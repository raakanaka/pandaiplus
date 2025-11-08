import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const setAnswer = mutation({
  args: {
    testAttemptId: v.id("testAttempt"),
    questionId: v.id("question"),
    testId: v.id("test"),
    testSectionId: v.id("testSection"),
    answerOptions: v.optional(v.array(v.string())),
    answerText: v.optional(v.string()),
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

    // Check if test is still accepting responses
    const test = await ctx.db.get(args.testId);
    if (!test) {
      throw new ConvexError({ message: "Test not found" });
    }

    if (test.finishedAt) {
      throw new ConvexError({
        message: "This test has been stopped by the organizer and is no longer accepting responses."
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
        answerOptions: args.answerOptions,
        answerText: args.answerText,
      });
    } else {
      await ctx.db.insert("testAttemptAnswer", {
        testId: args.testId,
        testAttemptId: args.testAttemptId,
        questionId: args.questionId,
        testSectionId: args.testSectionId,
        answerOptions: args.answerOptions,
        answerText: args.answerText,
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
