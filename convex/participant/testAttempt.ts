import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internal } from "../_generated/api";
import { checkConcurrentParticipantsLimit } from "../common/usage";
import {
  seededShuffle,
  createQuestionSeed,
  createAnswerSeed,
} from "../common/shuffle";
import { logActivity } from "../common/activityLog";
import { NOTIFICATION_TYPES } from "../common/notificationTypes";

export const start = mutation({
  args: {
    testSectionId: v.id("testSection"),
    clientIp: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("Unauthorized");
    }

    // Check Test Section
    const testSection = await ctx.db.get(args.testSectionId);
    if (!testSection) {
      throw new ConvexError("Test section not found");
    }

    const test = await ctx.db.get(testSection.testId);
    if (!test) {
      throw new ConvexError({ message: "Test not found" });
    }

    // ===== TEST AVAILABILITY VALIDATION =====

    // Check if test is scheduled and hasn't started yet
    if (test.scheduledStartAt && Date.now() < test.scheduledStartAt) {
      const startDate = new Date(test.scheduledStartAt).toLocaleString();
      throw new ConvexError({
        message: `This test is scheduled to start at ${startDate}. Please come back at the scheduled time.`,
      });
    }

    // Check if test is scheduled and has ended
    if (test.scheduledEndAt && Date.now() > test.scheduledEndAt) {
      throw new ConvexError({
        message: "This test has ended and is no longer accepting responses.",
      });
    }

    // Check if test has been stopped by organizer
    if (test.finishedAt) {
      throw new ConvexError({
        message:
          "This test has been stopped by the organizer and is no longer accepting responses.",
      });
    }

    // Check if test is paused
    if (test.pausedAt) {
      throw new ConvexError({
        message: "This test is currently paused. Please wait for the organizer to resume.",
        code: "TEST_PAUSED",
      });
    }

    // Check if test is published
    if (!test.isPublished) {
      throw new ConvexError({
        message: "This test is not published yet.",
      });
    }

    // ===== ACCESS CONTROL VALIDATION =====

    // Get user email for validation
    const user = await ctx.db.get(userId);
    if (!user || !user.email) {
      throw new ConvexError({ message: "User not found or email missing" });
    }
    const userEmail = user.email;

    // 1. Password Protection (applies to both public and private tests)
    if (test.password && test.password.length > 0) {
      const testSession = await ctx.db
        .query("testSession")
        .withIndex("by_test_id_participant_id", (q) =>
          q.eq("testId", test._id).eq("participantId", userId)
        )
        .first();
      if (!testSession || testSession.testPassword !== test.password) {
        throw new ConvexError({ message: "Incorrect password" });
      }
    }

    // 2. Private Access - Check Participant Whitelist
    if (test.access === "private") {
      let isAuthorized = false;

      // Check if user is in individual participants
      const individualParticipant = await ctx.db
        .query("testParticipant")
        .withIndex("by_test_id_email", (q) =>
          q.eq("testId", test._id).eq("email", userEmail)
        )
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .first();

      if (individualParticipant) {
        isAuthorized = true;
      } else {
        // Check if user belongs to any authorized groups
        const testGroups = await ctx.db
          .query("testParticipantGroup")
          .withIndex("by_test_id", (q) => q.eq("testId", test._id))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .collect();

        for (const testGroup of testGroups) {
          const groupMember = await ctx.db
            .query("userGroupMember")
            .withIndex("by_user_group_id", (q) =>
              q.eq("userGroupId", testGroup.userGroupId)
            )
            .filter((q) =>
              q.and(
                q.eq(q.field("email"), userEmail),
                q.lte(q.field("deletedAt"), 0)
              )
            )
            .first();

          if (groupMember) {
            isAuthorized = true;
            break;
          }
        }
      }

      if (!isAuthorized) {
        throw new ConvexError({
          message: "You are not authorized to access this test",
        });
      }
    }

    // 3. Email Domain Restrictions (applies to public tests)
    if (test.allowedEmailDomains && test.allowedEmailDomains.length > 0) {
      const emailDomain = userEmail.split("@")[1];
      if (!test.allowedEmailDomains.includes(emailDomain)) {
        throw new ConvexError({
          message: `Only users with email domains ${test.allowedEmailDomains.join(", ")} can access this test`,
        });
      }
    }

    // 4. IP Address Restrictions
    if (test.allowedIpAddresses && test.allowedIpAddresses.length > 0) {
      if (!args.clientIp || !test.allowedIpAddresses.includes(args.clientIp)) {
        throw new ConvexError({
          message: "Your IP address is not authorized to access this test",
        });
      }
    }

    // ===== END ACCESS CONTROL VALIDATION =====

    // If the user has already started the test, return the current test attempt
    const currentTestAttempt = await ctx.db
      .query("testAttempt")
      .withIndex("by_participant_test_section", (q) =>
        q.eq("participantId", userId).eq("testSectionId", args.testSectionId)
      )
      .first();

    if (currentTestAttempt) {
      return currentTestAttempt;
    }

    // Check concurrent participants limit before creating new attempt
    const participantsCheck = await checkConcurrentParticipantsLimit(ctx, test.organizationId);
    if (!participantsCheck.allowed) {
      throw new ConvexError({
        message: "This test is currently at capacity. Please wait a few minutes and try again, or contact the test organizer.",
        code: "CONCURRENT_PARTICIPANTS_LIMIT_EXCEEDED",
        title: "Test at Capacity",
        display: "dialog",
        current: participantsCheck.current,
        limit: participantsCheck.limit,
      });
    }

    // Check if this is the first attempt for this user+test (for activity logging)
    const existingAttempts = await ctx.db
      .query("testAttempt")
      .withIndex("by_participant_test", (q) =>
        q.eq("participantId", userId).eq("testId", test._id)
      )
      .first();
    const isFirstAttempt = !existingAttempts;

    // If not, create a new test attempt
    const newTestAttemptId = await ctx.db.insert("testAttempt", {
      participantId: userId,
      startedAt: Date.now(),
      testId: test._id,
      testSectionId: testSection._id,
    });

    const newTestAttempt = await ctx.db.get(newTestAttemptId);

    if (!newTestAttempt) {
      throw new ConvexError("Failed to create test attempt");
    }

    // Log participant_joined only on first section start
    if (isFirstAttempt) {
      await logActivity(ctx, {
        testId: test._id,
        eventType: "participant_joined",
        participantId: userId,
        participantName: user?.name,
        participantEmail: user?.email,
      });

      // Send notification to organizers
      await ctx.scheduler.runAfter(
        0,
        internal.internal.notifications.createNotification,
        {
          organizationId: test.organizationId,
          type: NOTIFICATION_TYPES.PARTICIPANT_JOINED,
          testId: test._id,
          testName: test.title,
          participantId: userId,
          participantName: user?.name,
          participantEmail: user?.email,
        }
      );
    }

    return newTestAttempt;
  },
});

export const getByTestId = query({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const testAttempt = await ctx.db
      .query("testAttempt")
      .withIndex("by_participant_test", (q) =>
        q.eq("participantId", userId).eq("testId", args.testId)
      )
      .collect();

    return testAttempt;
  },
});

export const getById = query({
  args: {
    id: v.id("testAttempt"),
  },
  handler: async (ctx, args) => {
    const testAttempt = await ctx.db.get(args.id);
    if (!testAttempt) {
      return null;
    }

    // Check if section duration has expired
    const testSection = await ctx.db.get(testAttempt.testSectionId);
    let isDurationExpired = false;
    if (testSection?.duration && !testAttempt.finishedAt) {
      const durationMs = testSection.duration * 60 * 1000; // Convert minutes to milliseconds
      const expiresAt = testAttempt.startedAt + durationMs;
      isDurationExpired = Date.now() > expiresAt;
    }

    const questions = await ctx.db
      .query("question")
      .withIndex("by_reference_id", (q) =>
        q.eq("referenceId", testAttempt.testSectionId)
      )
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Fetch test to check randomization settings
    const test = await ctx.db.get(testAttempt.testId);

    // Sort questions by order first (base ordering)
    let orderedQuestions = questions.sort((a, b) => a.order - b.order);

    // Apply question randomization if enabled
    if (test?.randomizeQuestions) {
      const questionSeed = createQuestionSeed(
        testAttempt.participantId,
        testAttempt._id
      );
      orderedQuestions = seededShuffle(orderedQuestions, questionSeed);
    }

    // Question types that have options to randomize
    // Excluded: matching-pairs (randomizing would change meaning), slider-scale (order is meaningful)
    const RANDOMIZABLE_OPTION_TYPES = [
      "multiple-choice",
      "yes-or-no",
    ];

    // Process questions: mask correct answers and optionally randomize options
    const processedQuestions = orderedQuestions.map((question) => {
      let options = question.options?.map((option) => ({
        ...option,
        isCorrect: false, // Mask the correct answer
      }));

      // Apply answer option randomization if enabled
      if (
        test?.randomizeAnswers &&
        options &&
        RANDOMIZABLE_OPTION_TYPES.includes(question.type)
      ) {
        const answerSeed = createAnswerSeed(
          testAttempt.participantId,
          testAttempt._id,
          question._id
        );
        options = seededShuffle(options, answerSeed);
      }

      return {
        ...question,
        options,
      };
    });

    return {
      ...testAttempt,
      questions: processedQuestions,
      isDurationExpired,
    };
  },
});

export const finish = mutation({
  args: {
    id: v.id("testAttempt"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("Unauthorized");
    }

    const testAttempt = await ctx.db.get(args.id);
    if (!testAttempt) {
      throw new ConvexError("Test attempt not found");
    }

    if (testAttempt.participantId !== userId) {
      throw new ConvexError("Unauthorized");
    }

    // Check if test is paused
    const test = await ctx.db.get(testAttempt.testId);
    if (test?.pausedAt) {
      throw new ConvexError({
        message: "This test is currently paused. Please wait for the organizer to resume.",
        code: "TEST_PAUSED",
      });
    }

    // Update the test attempt as finished
    await ctx.db.patch(args.id, {
      finishedAt: Date.now(),
    });

    // Fill in any missing grades as a safety net
    // Most grades should already exist due to reactive grading
    try {
      // Get all answers for this test attempt
      const answers = await ctx.db
        .query("testAttemptAnswer")
        .withIndex("by_attempt", (q) => q.eq("testAttemptId", args.id))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect();

      // Check each answer and trigger grading if missing
      for (const answer of answers) {
        const existingGrade = await ctx.db
          .query("questionGrade")
          .withIndex("by_answer", (q) =>
            q.eq("testAttemptAnswerId", answer._id)
          )
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .first();

        // Only create grade if it doesn't exist (safety net for edge cases)
        if (!existingGrade) {
          await ctx.scheduler.runAfter(
            0,
            internal.common.grading.recalculateGrade,
            {
              testAttemptAnswerId: answer._id,
            }
          );
        }
      }
    } catch (error) {
      // Log error but don't fail the finish operation
      console.error("Failed to fill in missing grades:", error);
    }

    // Log activity - section completed
    const section = await ctx.db.get(testAttempt.testSectionId);
    const user = await ctx.db.get(userId);
    await logActivity(ctx, {
      testId: testAttempt.testId,
      eventType: "section_completed",
      participantId: userId,
      participantName: user?.name,
      participantEmail: user?.email,
      metadata: {
        sectionName: section?.title,
        sectionId: section?._id,
      },
    });

    // Check if all sections are complete - if so, log test_submitted
    const allSections = await ctx.db
      .query("testSection")
      .withIndex("by_test_id", (q) => q.eq("testId", testAttempt.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    const allAttempts = await ctx.db
      .query("testAttempt")
      .withIndex("by_participant_test", (q) =>
        q.eq("participantId", userId).eq("testId", testAttempt.testId)
      )
      .collect();

    // Count completed sections (including the current one we just finished)
    const completedSections = allAttempts.filter((a) => a.finishedAt || a._id === args.id).length;
    const totalSections = allSections.length;

    if (completedSections >= totalSections && totalSections > 0) {
      await logActivity(ctx, {
        testId: testAttempt.testId,
        eventType: "test_submitted",
        participantId: userId,
        participantName: user?.name,
        participantEmail: user?.email,
      });

      // Send notification to organizers
      await ctx.scheduler.runAfter(
        0,
        internal.internal.notifications.createNotification,
        {
          organizationId: test!.organizationId,
          type: NOTIFICATION_TYPES.PARTICIPANT_SUBMITTED,
          testId: testAttempt.testId,
          testName: test!.title,
          participantId: userId,
          participantName: user?.name,
          participantEmail: user?.email,
        }
      );
    }

    return args.id;
  },
});
