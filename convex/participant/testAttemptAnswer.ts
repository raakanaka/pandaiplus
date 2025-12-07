import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internal } from "../_generated/api";
import { type Id } from "../_generated/dataModel";

export const setAnswer = mutation({
  args: {
    testAttemptId: v.id("testAttempt"),
    questionId: v.id("question"),
    answerOptions: v.optional(v.array(v.string())),
    answerText: v.optional(v.string()),
    answerMediaUrl: v.optional(v.string()),
    answerMediaMetadata: v.optional(
      v.object({
        extension: v.string(),
        size: v.number(),
        name: v.string(),
        durationMs: v.optional(v.number()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Check if test attempt exists and belongs to user
    const testAttempt = await ctx.db.get(args.testAttemptId);
    if (!testAttempt) {
      throw new ConvexError({ message: "Test attempt not found" });
    }

    if (testAttempt.participantId !== userId) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Check if attempt is already finished
    if (testAttempt.finishedAt) {
      throw new ConvexError({ message: "This test attempt has already been submitted" });
    }

    // Check if section duration has expired
    const testSection = await ctx.db.get(testAttempt.testSectionId);
    if (testSection?.duration) {
      const durationMs = testSection.duration * 60 * 1000; // Convert minutes to milliseconds
      const expiresAt = testAttempt.startedAt + durationMs;
      if (Date.now() > expiresAt) {
        throw new ConvexError({
          message: "Time expired. This section's duration has ended and is no longer accepting responses."
        });
      }
    }

    // Check if test is still accepting responses
    const test = await ctx.db.get(testAttempt.testId);
    if (!test) {
      throw new ConvexError({ message: "Test not found" });
    }

    if (test.finishedAt) {
      throw new ConvexError({
        message: "This test has been stopped by the organizer and is no longer accepting responses."
      });
    }

    if (test.pausedAt) {
      throw new ConvexError({
        message: "This test is currently paused. Please wait for the organizer to resume.",
        code: "TEST_PAUSED",
      });
    }

    if (test.scheduledEndAt && Date.now() > test.scheduledEndAt) {
      throw new ConvexError({
        message: "This test has ended and is no longer accepting responses."
      });
    }

    const question = await ctx.db.get(args.questionId);
    if (!question) {
      throw new ConvexError({ message: "Question not found" });
    }

    // Validate question is not deleted
    if (question.deletedAt && question.deletedAt > 0) {
      throw new ConvexError({ message: "This question has been removed" });
    }

    const existingAnswer = await ctx.db
      .query("testAttemptAnswer")
      .withIndex("by_attempt_and_question", (q) =>
        q
          .eq("testAttemptId", args.testAttemptId)
          .eq("questionId", args.questionId)
      )
      .first();

    let answerId: Id<"testAttemptAnswer">;

    if (existingAnswer) {
      // Update existing answer
      await ctx.db.patch(existingAnswer._id, {
        answerOptions: args.answerOptions,
        answerText: args.answerText,
        answerMediaUrl: args.answerMediaUrl,
        answerMediaMetadata: args.answerMediaMetadata,
      });
      answerId = existingAnswer._id;

      // Clear manual override if answer changed - so it gets re-graded
      const existingGrade = await ctx.db
        .query("questionGrade")
        .withIndex("by_answer", (q) => q.eq("testAttemptAnswerId", existingAnswer._id))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .first();

      if (existingGrade?.isOverridden) {
        await ctx.db.patch(existingGrade._id, {
          isOverridden: false,
        });
      }
    } else {
      // Create new answer
      answerId = await ctx.db.insert("testAttemptAnswer", {
        testId: testAttempt.testId,
        testAttemptId: args.testAttemptId,
        questionId: args.questionId,
        testSectionId: testAttempt.testSectionId,
        answerOptions: args.answerOptions,
        answerText: args.answerText,
        answerMediaUrl: args.answerMediaUrl,
        answerMediaMetadata: args.answerMediaMetadata,
      });
    }

    // REACTIVE GRADING: Calculate grade immediately when answer is submitted/changed
    await ctx.scheduler.runAfter(0, internal.common.grading.recalculateGrade, {
      testAttemptAnswerId: answerId,
    });

    return { answerId };
  },
});

export const toggleFlag = mutation({
  args: {
    testAttemptId: v.id("testAttempt"),
    questionId: v.id("question"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Check if test attempt exists and belongs to user
    const testAttempt = await ctx.db.get(args.testAttemptId);
    if (!testAttempt) {
      throw new ConvexError({ message: "Test attempt not found" });
    }

    if (testAttempt.participantId !== userId) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Check if attempt is already finished
    if (testAttempt.finishedAt) {
      throw new ConvexError({ message: "This test attempt has already been submitted" });
    }

    const existingAnswer = await ctx.db
      .query("testAttemptAnswer")
      .withIndex("by_attempt_and_question", (q) =>
        q
          .eq("testAttemptId", args.testAttemptId)
          .eq("questionId", args.questionId)
      )
      .first();

    if (existingAnswer) {
      await ctx.db.patch(existingAnswer._id, {
        isFlagged: !existingAnswer.isFlagged,
      });
    } else {
      await ctx.db.insert("testAttemptAnswer", {
        testId: testAttempt.testId,
        testAttemptId: args.testAttemptId,
        questionId: args.questionId,
        testSectionId: testAttempt.testSectionId,
        isFlagged: true,
      });
    }
  },
});

export const getByAttemptId = query({
  args: {
    testAttemptId: v.id("testAttempt"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("testAttemptAnswer")
      .withIndex("by_attempt", (q) => q.eq("testAttemptId", args.testAttemptId))
      .collect();
  },
});
