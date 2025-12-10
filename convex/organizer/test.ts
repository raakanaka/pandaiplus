import { ConvexError, v } from "convex/values";
import { mutation, query, type QueryCtx, type MutationCtx } from "../_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { type Id } from "../_generated/dataModel";
import { internal } from "../_generated/api";
import { finishTestWithReason } from "../internal/test";
import { validateSectionDurationsAgainstTestWindow } from "./testSection";
import { paginationOptsValidator } from "convex/server";
import { checkActiveTestsLimit, getOrganizationPlan, getEffectiveLimits } from "../common/usage";
import { isUnlimited } from "../common/planLimits";
import { logActivity } from "../common/activityLog";

/**
 * Check if scheduling a test in a time window would exceed the active tests limit
 * by counting overlapping tests during that window
 */
async function checkScheduledTestsOverlap(
  ctx: MutationCtx,
  organizationId: Id<"organization">,
  testId: Id<"test">,
  scheduledStartAt: number,
  scheduledEndAt?: number
): Promise<{ allowed: boolean; maxConcurrent: number; limit: number; conflictingTests: string[] }> {
  const planRecord = await getOrganizationPlan(ctx, organizationId);
  const limits = getEffectiveLimits(planRecord);
  const limit = limits.activeTests;

  // If unlimited, always allow
  if (isUnlimited(limit)) {
    return { allowed: true, maxConcurrent: 0, limit, conflictingTests: [] };
  }

  // Get all other published tests for this organization (excluding the current test)
  const otherTests = await ctx.db
    .query("test")
    .withIndex("by_organization_id", (q) => q.eq("organizationId", organizationId))
    .filter((q) =>
      q.and(
        q.neq(q.field("_id"), testId),
        q.eq(q.field("deletedAt"), undefined),
        q.eq(q.field("isPublished"), true),
        q.eq(q.field("finishedAt"), undefined)
      )
    )
    .collect();

  // Find tests that would overlap with the scheduled window
  // A test overlaps if: testStart < newEnd AND testEnd > newStart (or no end time)
  const overlappingTests = otherTests.filter((t) => {
    const testStart = t.scheduledStartAt || t._creationTime;
    const testEnd = t.scheduledEndAt;

    // New test's effective end (if no end, assume it runs indefinitely)
    const newStart = scheduledStartAt;
    const newEnd = scheduledEndAt;

    // Check overlap:
    // - If both have end times: overlap if testStart < newEnd AND testEnd > newStart
    // - If new test has no end: overlap if testEnd > newStart OR test has no end
    // - If existing test has no end: overlap if newEnd > testStart OR new has no end

    if (newEnd && testEnd) {
      // Both have end times
      return testStart < newEnd && testEnd > newStart;
    } else if (!newEnd && testEnd) {
      // New test has no end, existing has end
      return testEnd > newStart;
    } else if (newEnd && !testEnd) {
      // New test has end, existing has no end
      return testStart < newEnd;
    } else {
      // Neither has end - they will overlap at some point
      return true;
    }
  });

  const maxConcurrent = overlappingTests.length + 1; // +1 for the new test
  const allowed = maxConcurrent <= limit;
  const conflictingTests = overlappingTests.slice(0, 3).map(t => t.title || "Untitled Test");

  return { allowed, maxConcurrent, limit, conflictingTests };
}

export const createTest = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "User not found" });
    }

    const user = await ctx.db.get(userId);
    if (!user) {
      throw new ConvexError({ message: "User not found" });
    }

    const organizationId = user.selectedOrganizationId;
    const organizerId = user.selectedOrganizerId;
    if (!organizationId || !organizerId) {
      throw new ConvexError({ message: "Organization or organizer not found" });
    }

    const test = await ctx.db.insert("test", {
      title: "",
      access: "public",
      createdByOrganizerId: organizerId,
      organizationId,
      isPublished: false,
      showResultImmediately: false,
    });

    await ctx.db.insert("testSection", {
      order: 1,
      testId: test,
      title: "",
    });

    return test;
  },
});

export const getTests = query({
  args: {
    paginationOpts: paginationOptsValidator,
    status: v.optional(v.union(v.literal("all"), v.literal("active"), v.literal("scheduled"), v.literal("draft"), v.literal("finished"))),
    search: v.optional(v.string()),
    sort: v.optional(v.union(v.literal("recent"), v.literal("title-asc"), v.literal("title-desc"), v.literal("sections"))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return { page: [], continueCursor: "", isDone: true };
    }

    const user = await ctx.db.get(userId);
    if (!user) {
      return { page: [], continueCursor: "", isDone: true };
    }

    const organizationId = user.selectedOrganizationId;
    if (!organizationId) {
      return { page: [], continueCursor: "", isDone: true };
    }

    // Get all tests for the organization (we need to filter/sort before pagination)
    let tests = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q) =>
        q.eq("organizationId", organizationId)
      )
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .order("desc")
      .collect();

    // Enrich tests with aggregated stats
    let enrichedTests = await Promise.all(
      tests.map(async (test) => {
        // Get all sections for this test
        const sections = await ctx.db
          .query("testSection")
          .withIndex("by_test_id", (q) => q.eq("testId", test._id))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .collect();

        const sectionCount = sections.length;

        // Get total question count across all sections
        let questionCount = 0;
        let totalDuration = 0;

        for (const section of sections) {
          const questions = await ctx.db
            .query("question")
            .withIndex("by_reference_id", (q) => q.eq("referenceId", section._id))
            .filter((q) => q.lte(q.field("deletedAt"), 0))
            .collect();

          questionCount += questions.length;

          // Sum section durations if set
          if (section.duration) {
            totalDuration += section.duration;
          }
        }

        // Get attempt count for this test
        const attempts = await ctx.db
          .query("testAttempt")
          .withIndex("by_test", (q) => q.eq("testId", test._id))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .collect();

        const attemptCount = attempts.length;

        return {
          ...test,
          stats: {
            questionCount,
            attemptCount,
            sectionCount,
            totalDuration: totalDuration > 0 ? totalDuration : undefined,
          },
        };
      })
    );

    // Apply status filter
    const statusFilter = args.status || "all";
    if (statusFilter !== "all") {
      const now = Date.now();
      enrichedTests = enrichedTests.filter((test) => {
        const scheduledStart = test.scheduledStartAt;
        const scheduledEnd = test.scheduledEndAt;
        const finished = test.finishedAt;

        // Determine status (same logic as frontend)
        let testStatus = "draft";
        if (finished || (scheduledEnd && now > scheduledEnd)) {
          testStatus = "finished";
        } else if (test.isPublished && scheduledStart && scheduledStart > now) {
          testStatus = "scheduled";
        } else if (test.isPublished && (!scheduledStart || scheduledStart <= now)) {
          testStatus = "active";
        }

        return testStatus === statusFilter;
      });
    }

    // Apply search filter
    const searchQuery = args.search?.toLowerCase().trim();
    if (searchQuery) {
      enrichedTests = enrichedTests.filter((test) => {
        const title = (test.title || "").toLowerCase();
        const description = (test.description || "").toLowerCase();
        return title.includes(searchQuery) || description.includes(searchQuery);
      });
    }

    // Apply sorting
    const sortBy = args.sort || "recent";
    enrichedTests.sort((a, b) => {
      switch (sortBy) {
        case "recent":
          return b._creationTime - a._creationTime;
        case "title-asc":
          return (a.title || "Untitled Test").localeCompare(b.title || "Untitled Test");
        case "title-desc":
          return (b.title || "Untitled Test").localeCompare(a.title || "Untitled Test");
        case "sections":
          return (b.stats?.sectionCount || 0) - (a.stats?.sectionCount || 0);
        default:
          return 0;
      }
    });

    // Manual pagination
    const { numItems, cursor } = args.paginationOpts;
    const startIndex = cursor ? parseInt(cursor as string) : 0;
    const endIndex = startIndex + numItems;
    const page = enrichedTests.slice(startIndex, endIndex);
    const hasMore = endIndex < enrichedTests.length;

    return {
      page,
      continueCursor: hasMore ? endIndex.toString() : "",
      isDone: !hasMore,
    };
  },
});

export const deleteTest = mutation({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "You are not allowed to delete this test" });
    }

    // Cancel any scheduled jobs before deleting
    await cancelJobSafely(ctx, test.activationJobId);
    await cancelJobSafely(ctx, test.finishJobId);

    // Soft delete the test
    await ctx.db.patch(args.testId, {
      deletedAt: Date.now(),
    });
  },
});

export const getTestById = query({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner) {
      return null;
    }

    if (!test) {
      return null;
    }

    // Check if test is deleted
    if (test.deletedAt) {
      return null;
    }

    return test;
  },
});

export const updateTest = mutation({
  args: {
    testId: v.id("test"),
    data: v.object({
      title: v.string(),
      access: v.union(v.literal("public"), v.literal("private")),
      showResultImmediately: v.optional(v.boolean()), // Deprecated - use resultsReleased instead
      isPublished: v.boolean(),
      description: v.optional(v.string()),
      finishedAt: v.optional(v.number()),
      randomizeQuestions: v.optional(v.boolean()),
      randomizeAnswers: v.optional(v.boolean()),
      resultsReleased: v.optional(v.boolean()),
    }),
  },
  handler: async (ctx, args) => {
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "You are not allowed to update this test" });
    }

    // Cancel scheduled jobs if unpublishing or finishing the test
    const shouldCancelJobs = args.data.isPublished === false || args.data.finishedAt !== undefined;

    if (shouldCancelJobs) {
      await cancelJobSafely(ctx, test.activationJobId);
      await cancelJobSafely(ctx, test.finishJobId);

      await ctx.db.patch(args.testId, {
        title: args.data.title,
        access: args.data.access,
        showResultImmediately: args.data.showResultImmediately,
        isPublished: args.data.isPublished,
        description: args.data.description,
        finishedAt: args.data.finishedAt,
        randomizeQuestions: args.data.randomizeQuestions,
        randomizeAnswers: args.data.randomizeAnswers,
        resultsReleased: args.data.resultsReleased,
        // Clear job IDs when cancelling jobs
        activationJobId: undefined,
        finishJobId: undefined,
      });
    } else {
      await ctx.db.patch(args.testId, {
        title: args.data.title,
        access: args.data.access,
        showResultImmediately: args.data.showResultImmediately,
        isPublished: args.data.isPublished,
        description: args.data.description,
        finishedAt: args.data.finishedAt,
        randomizeQuestions: args.data.randomizeQuestions,
        randomizeAnswers: args.data.randomizeAnswers,
        resultsReleased: args.data.resultsReleased,
      });
    }
  },
});

/**
 * Toggle duration mode between schedule-based and section-based
 */
export const toggleUseSectionDurations = mutation({
  args: {
    testId: v.id("test"),
    useSectionDurations: v.boolean(),
  },
  handler: async (ctx, args) => {
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "You are not allowed to update this test" });
    }

    // When turning OFF section durations, clear all section duration values
    if (!args.useSectionDurations) {
      const sections = await ctx.db
        .query("testSection")
        .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect();

      // Clear duration for all sections
      await Promise.all(
        sections.map((section) =>
          ctx.db.patch(section._id, { duration: undefined })
        )
      );
    }

    await ctx.db.patch(args.testId, {
      useSectionDurations: args.useSectionDurations,
    });

    return { success: true };
  },
});

/**
 * Toggle results visibility for participants
 */
export const toggleResultsReleased = mutation({
  args: {
    testId: v.id("test"),
    resultsReleased: v.boolean(),
  },
  handler: async (ctx, args) => {
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "You are not allowed to update this test" });
    }

    await ctx.db.patch(args.testId, {
      resultsReleased: args.resultsReleased,
    });

    return { success: true };
  },
});

export const duplicateTest = mutation({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const { isOwner } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner) {
      throw new ConvexError({ message: "You are not allowed to duplicate this test" });
    }

    // Duplicate the test
    const test = await ctx.db.get(args.testId);
    if (!test) {
      throw new ConvexError({ message: "Test not found" });
    }

    const newTestId = await ctx.db.insert("test", {
      title: `${test.title} (Copy)`,
      access: test.access,
      createdByOrganizerId: test.createdByOrganizerId,
      organizationId: test.organizationId,
      isPublished: false,
      showResultImmediately: test.showResultImmediately,
      description: test.description,
      randomizeQuestions: test.randomizeQuestions,
      randomizeAnswers: test.randomizeAnswers,
      // Note: activationJobId, finishJobId, and type are intentionally excluded
      // Duplicates should never inherit scheduler jobs or deprecated fields from the original test
    });

    // Duplicate the all test sections
    const testSections = await ctx.db
      .query("testSection")
      .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    for (const testSection of testSections) {
      const newTestSectionId = await ctx.db.insert("testSection", {
        testId: newTestId,
        order: testSection.order,
        title: testSection.title,
        description: testSection.description,
        duration: testSection.duration,
      });

      // Duplicate the all test questions
      const testQuestions = await ctx.db
        .query("question")
        .withIndex("by_reference_id", (q) =>
          q.eq("referenceId", testSection._id)
        )
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect();

      for (const question of testQuestions) {
        await ctx.db.insert("question", {
          referenceId: newTestSectionId,
          allowMultipleAnswers: question.allowMultipleAnswers,
          order: question.order,
          organizationId: question.organizationId,
          pointValue: question.pointValue,
          question: question.question,
          type: question.type,
          options: question.options,
        });
      }
    }

    return newTestId;
  },
});

export async function checkTestOwnership(ctx: QueryCtx, testId: Id<"test">) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    return {
      isOwner: false,
      test: null,
    };
  }

  const user = await ctx.db.get(userId);
  if (!user) {
    return {
      isOwner: false,
      test: null,
    };
  }

  // check if the test is available
  const test = await ctx.db.get(testId);
  if (!test) {
    return {
      isOwner: false,
      test: null,
    };
  }

  const organizationId = user.selectedOrganizationId;
  if (!organizationId) {
    return {
      isOwner: false,
      test: null,
    };
  }

  // check if the user is the owner of the test
  if (test.organizationId !== organizationId) {
    return {
      isOwner: false,
      test: null,
    };
  }

  return {
    isOwner: true,
    test,
  };
}

/**
 * Safely cancel a scheduled job
 * Returns true if cancellation succeeded or job doesn't exist
 * Returns false if cancellation failed (job might be executing)
 */
async function cancelJobSafely(
  ctx: { scheduler: { cancel: (jobId: Id<"_scheduled_functions">) => Promise<void> } },
  jobId: Id<"_scheduled_functions"> | undefined
): Promise<boolean> {
  if (!jobId) {
    return true; // No job to cancel
  }

  try {
    await ctx.scheduler.cancel(jobId);
    return true;
  } catch (error) {
    // Job might already be executed or cancelled, log but don't throw
    console.warn(`Failed to cancel scheduler job ${jobId}:`, error);
    return false;
  }
}

/**
 * Publish a test with optional scheduling
 * Supports both immediate publishing and scheduled publishing
 */
export const publishTest = mutation({
  args: {
    testId: v.id("test"),
    startOption: v.union(v.literal("now"), v.literal("schedule")),
    scheduledStartAt: v.optional(v.number()),
    scheduledEndAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { testId, startOption, scheduledStartAt, scheduledEndAt } = args;

    // Check ownership
    const { isOwner, test } = await checkTestOwnership(ctx, testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "You are not allowed to publish this test" });
    }

    const now = Date.now();

    // Check active tests limit
    if (args.startOption === "now") {
      // For immediate publishing, check current active tests
      const activeTestsCheck = await checkActiveTestsLimit(ctx, test.organizationId);
      if (!activeTestsCheck.allowed) {
        throw new ConvexError({
          message: `You've reached the maximum of ${activeTestsCheck.limit} active tests on your current plan. Finish or unpublish existing tests to publish new ones.`,
          code: "ACTIVE_TESTS_LIMIT_EXCEEDED",
          title: "Active Tests Limit Reached",
          display: "dialog",
          action: "Upgrade Plan",
          redirect: "/app/settings?tab=billing",
          current: activeTestsCheck.current,
          limit: activeTestsCheck.limit,
          plan: activeTestsCheck.plan,
        });
      }
    } else if (args.startOption === "schedule" && scheduledStartAt) {
      // For scheduled tests, check if the time window would overlap with too many other tests
      const overlapCheck = await checkScheduledTestsOverlap(
        ctx,
        test.organizationId,
        testId,
        scheduledStartAt,
        scheduledEndAt
      );
      if (!overlapCheck.allowed) {
        const conflictList = overlapCheck.conflictingTests.length > 0
          ? `\n\nConflicting tests:\n• ${overlapCheck.conflictingTests.join("\n• ")}`
          : "";
        throw new ConvexError({
          message: `This schedule conflicts with ${overlapCheck.maxConcurrent - 1} other test(s), exceeding your limit of ${overlapCheck.limit} simultaneous active tests.${conflictList}`,
          code: "SCHEDULED_TESTS_OVERLAP_LIMIT_EXCEEDED",
          title: "Schedule Conflict",
          display: "dialog",
          action: "Upgrade Plan",
          redirect: "/app/settings?tab=billing",
          maxConcurrent: overlapCheck.maxConcurrent,
          limit: overlapCheck.limit,
        });
      }
    }

    // Get all sections for validation
    const allSections = await ctx.db
      .query("testSection")
      .withIndex("by_test_id", (q) => q.eq("testId", testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Validation for section-based duration mode
    if (test.useSectionDurations) {
      // Check that all sections have durations set
      const sectionsWithoutDuration = allSections.filter((s) => !s.duration || s.duration <= 0);
      if (sectionsWithoutDuration.length > 0) {
        throw new ConvexError({
          message: `All sections must have a duration when using section-based durations. ${sectionsWithoutDuration.length} section(s) missing duration. Please set durations in Questions page.`
        });
      }

      // IMPORTANT: First check if test already has a schedule set (via access settings path)
      // This handles the case where user sets schedule in settings, then clicks publish
      if (test.scheduledStartAt && test.scheduledEndAt && !scheduledStartAt && !scheduledEndAt) {
        const existingValidation = await validateSectionDurationsAgainstTestWindow(ctx, testId);
        if (!existingValidation.valid) {
          throw new ConvexError({
            message: `Cannot publish test:\n\nTotal section duration: ${existingValidation.totalSectionDuration} min\nAvailability window: ${existingValidation.testWindowMinutes} min\n\nPlease adjust section durations or extend the availability window.`
          });
        }
      }

      // Validate that section durations fit within test schedule window (if both exist)
      // This handles the publish dialog path where schedule is set inline
      if (scheduledEndAt) {
        // Temporarily calculate what the test window would be
        const effectiveStartTime = startOption === "now" ? now : scheduledStartAt!;
        const tempTestWindowMinutes = Math.floor((scheduledEndAt - effectiveStartTime) / (1000 * 60));

        const totalSectionDuration = allSections.reduce((sum, s) => sum + (s.duration || 0), 0);

        if (totalSectionDuration > 0 && totalSectionDuration > tempTestWindowMinutes) {
          throw new ConvexError({
            message: `Cannot publish test:\n\nTotal section duration: ${totalSectionDuration} min\nAvailability window: ${tempTestWindowMinutes} min\n\nPlease adjust section durations or extend the availability window.`
          });
        }
      }
    }
    // Note: Schedule-based tests (when not using section durations) can also support manual stop
    // There's no architectural reason to require an end time for all schedule-based tests

    // Validate timestamps - don't allow scheduling in the past
    if (startOption === "schedule") {
      if (!scheduledStartAt) {
        throw new ConvexError({ message: "Scheduled start time is required when scheduling" });
      }
      if (scheduledStartAt < now) {
        throw new ConvexError({ message: "Cannot schedule test to start in the past" });
      }
    }

    if (scheduledEndAt !== undefined && scheduledEndAt < now) {
      throw new ConvexError({ message: "Cannot schedule test to end in the past" });
    }

    if (scheduledStartAt && scheduledEndAt && scheduledEndAt <= scheduledStartAt) {
      throw new ConvexError({ message: "End time must be after start time" });
    }

    // Cancel existing scheduled jobs if they exist (for rescheduling)
    await cancelJobSafely(ctx, test.activationJobId);
    await cancelJobSafely(ctx, test.finishJobId);

    let updates: any = {};
    let activationJobId: Id<"_scheduled_functions"> | undefined;
    let finishJobId: Id<"_scheduled_functions"> | undefined;

    // Handle start scheduling
    if (startOption === "now") {
      updates.isPublished = true;
      updates.scheduledStartAt = now;
      updates.activationJobId = undefined; // Clear any existing job ID
    } else if (startOption === "schedule" && scheduledStartAt) {
      // Set isPublished to true so test can be shared before it starts
      updates.isPublished = true;
      updates.scheduledStartAt = scheduledStartAt;

      // Schedule activation job (validated to be in future)
      activationJobId = await ctx.scheduler.runAt(
        scheduledStartAt,
        internal.internal.test.activateTest,
        { testId }
      );
      updates.activationJobId = activationJobId;
    } else {
      throw new ConvexError({ message: "Invalid start option or missing scheduled start time" });
    }

    // Handle end scheduling
    if (scheduledEndAt) {
      updates.scheduledEndAt = scheduledEndAt;

      // Schedule finish job (validated to be in future and after start)
      finishJobId = await ctx.scheduler.runAt(
        scheduledEndAt,
        internal.internal.test.finishTest,
        { testId }
      );
      updates.finishJobId = finishJobId;
    } else {
      updates.scheduledEndAt = undefined;
      updates.finishJobId = undefined;
    }

    // Update the test
    await ctx.db.patch(testId, updates);

    return { success: true };
  }
});

/**
 * Update test schedule (change end date/duration while active)
 */
export const updateTestSchedule = mutation({
  args: {
    testId: v.id("test"),
    scheduledEndAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { testId, scheduledEndAt } = args;
    
    // Check ownership
    const { isOwner, test } = await checkTestOwnership(ctx, testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "You are not allowed to update this test schedule" });
    }

    // Validate timestamp
    const now = Date.now();
    if (scheduledEndAt !== undefined && scheduledEndAt < now) {
      throw new ConvexError({ message: "Cannot schedule test to end in the past" });
    }

    // Validate that section durations fit within new test schedule window
    if (scheduledEndAt && test.scheduledStartAt) {
      const validation = await validateSectionDurationsAgainstTestWindow(ctx, testId);

      // Manually check with the new end time since validation uses current DB state
      const newTestWindowMinutes = Math.floor((scheduledEndAt - test.scheduledStartAt) / (1000 * 60));

      if (validation.totalSectionDuration && validation.totalSectionDuration > newTestWindowMinutes) {
        throw new ConvexError({
          message: `Cannot update schedule: Total section duration (${validation.totalSectionDuration} min) exceeds new test window (${newTestWindowMinutes} min). Please adjust section durations or extend the end time.`
        });
      }
    }

    // Cancel existing finish job if it exists
    await cancelJobSafely(ctx, test.finishJobId);

    let updates: any = {
      scheduledEndAt,
      finishJobId: undefined
    };

    // Schedule new finish job if end date is provided
    if (scheduledEndAt) {
      const finishJobId = await ctx.scheduler.runAt(
        scheduledEndAt,
        internal.internal.test.finishTest,
        { testId }
      );
      updates.finishJobId = finishJobId;
    }

    await ctx.db.patch(testId, updates);

    return { success: true };
  }
});

/**
 * Stop/unpublish a test manually and cancel all scheduled jobs
 */
export const stopTest = mutation({
  args: {
    testId: v.id("test"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "You are not allowed to stop this test" });
    }

    // Cancel any remaining scheduled jobs
    await cancelJobSafely(ctx, test.activationJobId);
    await cancelJobSafely(ctx, test.finishJobId);

    const now = Date.now();
    const hasStarted = test.scheduledStartAt && test.scheduledStartAt <= now;

    // Update test to unpublished state and clear schedules
    await ctx.db.patch(args.testId, {
      isPublished: false,
      // Clear scheduler job IDs since we canceled them
      activationJobId: undefined,
      finishJobId: undefined,
      // Clear schedule times
      scheduledStartAt: undefined,
      scheduledEndAt: undefined,
    });

    // If test has started, finish it with reason
    // If it's just scheduled for the future, we're only cancelling (not finishing)
    if (hasStarted) {
      await finishTestWithReason(ctx, args.testId, args.reason);

      // Log activity for test ended
      await logActivity(ctx, {
        testId: args.testId,
        eventType: "test_ended",
        metadata: args.reason ? { reason: args.reason } : undefined,
      });
    }

    return { success: true };
  },
});

/**
 * Pause a running test - freezes time for all participants
 */
export const pauseTest = mutation({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "You are not allowed to pause this test" });
    }

    // Validate test state
    if (!test.isPublished) {
      throw new ConvexError({ message: "Cannot pause a test that is not published" });
    }

    if (test.finishedAt) {
      throw new ConvexError({ message: "Cannot pause a test that has already finished" });
    }

    if (test.pausedAt) {
      throw new ConvexError({ message: "Test is already paused" });
    }

    const now = Date.now();

    // Check if test has started
    if (test.scheduledStartAt && test.scheduledStartAt > now) {
      throw new ConvexError({ message: "Cannot pause a test that has not started yet" });
    }

    // Cancel the finish job while paused (we'll reschedule on resume)
    await cancelJobSafely(ctx, test.finishJobId);

    await ctx.db.patch(args.testId, {
      pausedAt: now,
      finishJobId: undefined,
    });

    // Log activity
    await logActivity(ctx, {
      testId: args.testId,
      eventType: "test_paused",
    });

    return { success: true };
  },
});

/**
 * Resume a paused test - restarts time for all participants
 */
export const resumeTest = mutation({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "You are not allowed to resume this test" });
    }

    if (!test.pausedAt) {
      throw new ConvexError({ message: "Test is not paused" });
    }

    const now = Date.now();
    const pauseDuration = now - test.pausedAt;
    const newTotalPausedDuration = (test.totalPausedDuration || 0) + pauseDuration;

    let updates: Record<string, unknown> = {
      pausedAt: undefined,
      totalPausedDuration: newTotalPausedDuration,
    };

    // If there's a scheduled end time, adjust it by the pause duration
    if (test.scheduledEndAt) {
      const newEndTime = test.scheduledEndAt + pauseDuration;
      updates.scheduledEndAt = newEndTime;

      // Reschedule the finish job with the new end time
      const finishJobId = await ctx.scheduler.runAt(
        newEndTime,
        internal.internal.test.finishTest,
        { testId: args.testId }
      );
      updates.finishJobId = finishJobId;
    }

    await ctx.db.patch(args.testId, updates);

    // Log activity
    await logActivity(ctx, {
      testId: args.testId,
      eventType: "test_resumed",
    });

    return { success: true };
  },
});

/**
 * Extend test time - add additional minutes or set a new end time
 */
export const extendTestTime = mutation({
  args: {
    testId: v.id("test"),
    additionalMinutes: v.optional(v.number()),
    newEndTime: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "You are not allowed to extend this test" });
    }

    if (!test.isPublished) {
      throw new ConvexError({ message: "Cannot extend a test that is not published" });
    }

    if (test.finishedAt) {
      throw new ConvexError({ message: "Cannot extend a test that has already finished" });
    }

    // Must provide either additionalMinutes or newEndTime
    if (!args.additionalMinutes && !args.newEndTime) {
      throw new ConvexError({ message: "Must provide either additionalMinutes or newEndTime" });
    }

    const now = Date.now();
    let newScheduledEndAt: number;

    if (args.newEndTime) {
      // Validate new end time is in the future
      if (args.newEndTime <= now) {
        throw new ConvexError({ message: "New end time must be in the future" });
      }
      newScheduledEndAt = args.newEndTime;
    } else if (args.additionalMinutes) {
      // Add minutes to current end time, or from now if no end time
      const baseTime = test.scheduledEndAt || now;
      newScheduledEndAt = baseTime + (args.additionalMinutes * 60 * 1000);

      // Validate result is in the future
      if (newScheduledEndAt <= now) {
        throw new ConvexError({ message: "Extended end time must be in the future" });
      }
    } else {
      throw new ConvexError({ message: "Invalid extension parameters" });
    }

    // Cancel existing finish job
    await cancelJobSafely(ctx, test.finishJobId);

    let updates: Record<string, unknown> = {
      scheduledEndAt: newScheduledEndAt,
    };

    // Only schedule finish job if test is not paused
    if (!test.pausedAt) {
      const finishJobId = await ctx.scheduler.runAt(
        newScheduledEndAt,
        internal.internal.test.finishTest,
        { testId: args.testId }
      );
      updates.finishJobId = finishJobId;
    } else {
      updates.finishJobId = undefined;
    }

    await ctx.db.patch(args.testId, updates);

    // Log activity
    await logActivity(ctx, {
      testId: args.testId,
      eventType: "time_extended",
      metadata: args.additionalMinutes ? { minutes: args.additionalMinutes } : undefined,
    });

    return { success: true, newEndTime: newScheduledEndAt };
  },
});
