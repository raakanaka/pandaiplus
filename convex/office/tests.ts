import { v } from "convex/values";
import { query, mutation } from "../_generated/server";
import { ConvexError } from "convex/values";

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

type TestStatus = "draft" | "active" | "scheduled" | "paused" | "finished";

/**
 * Determine test status
 */
function getTestStatus(test: {
  isPublished: boolean;
  scheduledStartAt?: number;
  scheduledEndAt?: number;
  finishedAt?: number;
  pausedAt?: number;
}, now: number): TestStatus {
  if (test.finishedAt || (test.scheduledEndAt && now > test.scheduledEndAt)) {
    return "finished";
  }
  if (test.pausedAt) {
    return "paused";
  }
  if (test.isPublished && test.scheduledStartAt && test.scheduledStartAt > now) {
    return "scheduled";
  }
  if (test.isPublished && (!test.scheduledStartAt || test.scheduledStartAt <= now)) {
    return "active";
  }
  return "draft";
}

/**
 * Format relative time
 */
function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} mins ago`;
  if (hours < 24) return `${hours} hours ago`;
  if (days === 1) return "1 day ago";
  if (days < 7) return `${days} days ago`;

  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ============================================================================
// QUERIES
// ============================================================================

/**
 * List all tests with filtering and pagination
 */
export const listTests = query({
  args: {
    search: v.optional(v.string()),
    status: v.optional(v.union(
      v.literal("all"),
      v.literal("draft"),
      v.literal("active"),
      v.literal("scheduled"),
      v.literal("paused"),
      v.literal("finished")
    )),
    limit: v.optional(v.number()),
    cursor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 20;
    const now = Date.now();

    // Get all tests (not deleted)
    let tests = await ctx.db
      .query("test")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .order("desc")
      .collect();

    // Compute status for each test
    const testsWithStatus = tests.map((test) => ({
      ...test,
      status: getTestStatus(test, now),
    }));

    // Filter by status if specified
    let filteredTests = testsWithStatus;
    if (args.status && args.status !== "all") {
      filteredTests = testsWithStatus.filter((t) => t.status === args.status);
    }

    // Filter by search if specified
    if (args.search && args.search.trim() !== "") {
      const searchLower = args.search.toLowerCase();
      filteredTests = filteredTests.filter((test) =>
        test.title.toLowerCase().includes(searchLower)
      );
    }

    // Simple pagination using cursor
    let startIndex = 0;
    if (args.cursor) {
      const cursorIndex = filteredTests.findIndex((t) => t._id === args.cursor);
      if (cursorIndex !== -1) {
        startIndex = cursorIndex + 1;
      }
    }

    const paginatedTests = filteredTests.slice(startIndex, startIndex + limit);
    const hasMore = startIndex + limit < filteredTests.length;
    const nextCursor = hasMore ? paginatedTests[paginatedTests.length - 1]?._id : undefined;

    // Enrich with additional data
    const enrichedTests = await Promise.all(
      paginatedTests.map(async (test) => {
        // Get organization
        const org = await ctx.db.get(test.organizationId);

        // Get participant count
        const attempts = await ctx.db
          .query("testAttempt")
          .withIndex("by_test", (q) => q.eq("testId", test._id))
          .filter((q) => q.eq(q.field("deletedAt"), undefined))
          .collect();

        const uniqueParticipants = new Set(attempts.map((a) => a.participantId)).size;

        // Get question count
        const sections = await ctx.db
          .query("testSection")
          .filter((q) =>
            q.and(
              q.eq(q.field("testId"), test._id),
              q.eq(q.field("deletedAt"), undefined)
            )
          )
          .collect();

        let questionCount = 0;
        for (const section of sections) {
          const questions = await ctx.db
            .query("question")
            .filter((q) =>
              q.and(
                q.eq(q.field("referenceId"), section._id),
                q.eq(q.field("deletedAt"), undefined)
              )
            )
            .collect();
          questionCount += questions.length;
        }

        return {
          id: test._id,
          title: test.title,
          description: test.description,
          status: test.status,
          access: test.access,
          isPublished: test.isPublished,
          organizationId: test.organizationId,
          organizationName: org?.name || "Unknown",
          participants: uniqueParticipants,
          questions: questionCount,
          scheduledStartAt: test.scheduledStartAt,
          scheduledEndAt: test.scheduledEndAt,
          createdAt: test._creationTime,
          created: formatRelativeTime(test._creationTime),
        };
      })
    );

    return {
      tests: enrichedTests,
      hasMore,
      nextCursor,
      total: filteredTests.length,
    };
  },
});

/**
 * Get a single test by ID with full details
 */
export const getTest = query({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const test = await ctx.db.get(args.testId);
    if (!test || test.deletedAt) {
      return null;
    }

    const status = getTestStatus(test, now);

    // Get organization
    const org = await ctx.db.get(test.organizationId);

    // Get creator
    const creator = await ctx.db.get(test.createdByOrganizerId);
    let creatorUser = null;
    if (creator) {
      creatorUser = await ctx.db.get(creator.userId);
    }

    // Get sections and questions
    const sections = await ctx.db
      .query("testSection")
      .filter((q) =>
        q.and(
          q.eq(q.field("testId"), test._id),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .collect();

    let totalQuestions = 0;
    for (const section of sections) {
      const questions = await ctx.db
        .query("question")
        .filter((q) =>
          q.and(
            q.eq(q.field("referenceId"), section._id),
            q.eq(q.field("deletedAt"), undefined)
          )
        )
        .collect();
      totalQuestions += questions.length;
    }

    // Get attempts and participants
    const attempts = await ctx.db
      .query("testAttempt")
      .withIndex("by_test", (q) => q.eq("testId", test._id))
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const uniqueParticipants = new Set(attempts.map((a) => a.participantId)).size;
    const completedAttempts = attempts.filter((a) => a.finishedAt).length;

    return {
      id: test._id,
      title: test.title,
      description: test.description,
      status,
      access: test.access,
      isPublished: test.isPublished,
      showResultImmediately: test.showResultImmediately,
      organizationId: test.organizationId,
      organizationName: org?.name || "Unknown",
      createdBy: creatorUser ? {
        name: creatorUser.name,
        email: creatorUser.email,
      } : null,
      sections: sections.length,
      questions: totalQuestions,
      participants: uniqueParticipants,
      completedAttempts,
      scheduledStartAt: test.scheduledStartAt,
      scheduledEndAt: test.scheduledEndAt,
      finishedAt: test.finishedAt,
      pausedAt: test.pausedAt,
      createdAt: test._creationTime,
    };
  },
});

/**
 * Get test statistics
 */
export const getTestStats = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const thisMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();

    // Get all tests (not deleted)
    const allTests = await ctx.db
      .query("test")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Count by status
    const statusCounts = {
      draft: 0,
      active: 0,
      scheduled: 0,
      paused: 0,
      finished: 0,
    };

    for (const test of allTests) {
      const status = getTestStatus(test, now);
      statusCounts[status]++;
    }

    // This month's tests
    const thisMonthTests = allTests.filter((t) => t._creationTime >= thisMonthStart);

    // Get total attempts
    const allAttempts = await ctx.db
      .query("testAttempt")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const completedAttempts = allAttempts.filter((a) => a.finishedAt).length;

    return {
      total: allTests.length,
      ...statusCounts,
      newThisMonth: thisMonthTests.length,
      totalAttempts: allAttempts.length,
      completedAttempts,
    };
  },
});

// ============================================================================
// MUTATIONS
// ============================================================================

/**
 * Force finish a test
 */
export const forceFinishTest = mutation({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const test = await ctx.db.get(args.testId);
    if (!test || test.deletedAt) {
      throw new ConvexError({ message: "Test not found" });
    }

    await ctx.db.patch(args.testId, {
      finishedAt: Date.now(),
      stoppedReason: "Stopped by admin",
    });

    return { success: true };
  },
});

/**
 * Delete test (soft delete)
 */
export const deleteTest = mutation({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const test = await ctx.db.get(args.testId);
    if (!test) {
      throw new ConvexError({ message: "Test not found" });
    }

    await ctx.db.patch(args.testId, {
      deletedAt: Date.now(),
    });

    return { success: true };
  },
});
