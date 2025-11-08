import { ConvexError, v } from "convex/values";
import { query, mutation } from "../_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { checkTestOwnership } from "./test";

// Get participant submission with all answers and questions
export const getParticipantSubmission = query({
  args: {
    testId: v.id("test"),
    participantId: v.id("users"),
  },
  async handler(ctx, args) {
    const user = await getAuthUserId(ctx);
    if (!user) {
      return null;
    }

    const { isOwner } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner) {
      return null;
    }

    // Get participant info
    const participant = await ctx.db.get(args.participantId);
    if (!participant) {
      return null;
    }

    // Get all test sections
    const testSections = await ctx.db
      .query("testSection")
      .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Get all attempts for this participant
    const attempts = await ctx.db
      .query("testAttempt")
      .withIndex("by_participant_test", (q) =>
        q.eq("participantId", args.participantId).eq("testId", args.testId)
      )
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Build submission data
    const sections = await Promise.all(
      testSections.map(async (section) => {
        const attempt = attempts.find((a) => a.testSectionId === section._id);
        if (!attempt) {
          return {
            section,
            attempt: null,
            questions: [],
          };
        }

        // Get questions for this section
        const questions = await ctx.db
          .query("question")
          .withIndex("by_reference_id", (q) => q.eq("referenceId", section._id))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .collect();

        // Get answers for this attempt
        const answers = await ctx.db
          .query("testAttemptAnswer")
          .withIndex("by_attempt", (q) => q.eq("testAttemptId", attempt._id))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .collect();

        // Get grades for these answers
        const grades = await ctx.db
          .query("questionGrade")
          .withIndex("by_test_attempt", (q) => q.eq("testAttemptId", attempt._id))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .collect();

        // Map questions with answers and grades
        const questionsWithAnswers = questions
          .sort((a, b) => a.order - b.order)
          .map((question) => {
            const answer = answers.find((a) => a.questionId === question._id);
            const grade = grades.find((g) => g.questionId === question._id);

            return {
              question,
              answer,
              grade,
            };
          });

        return {
          section,
          attempt,
          questions: questionsWithAnswers,
        };
      })
    );

    return {
      participant: {
        _id: participant._id,
        name: participant.name,
        email: participant.email,
        image: participant.image,
      },
      sections: sections.filter((s) => s.attempt !== null),
    };
  },
});

// Grade a specific answer
export const gradeAnswer = mutation({
  args: {
    testAttemptAnswerId: v.id("testAttemptAnswer"),
    manualScore: v.number(),
    feedback: v.optional(v.string()),
    needsReview: v.optional(v.boolean()),
  },
  async handler(ctx, args) {
    const user = await getAuthUserId(ctx);
    if (!user) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Get the answer
    const answer = await ctx.db.get(args.testAttemptAnswerId);
    if (!answer) {
      throw new ConvexError({ message: "Answer not found" });
    }

    // Check ownership
    const { isOwner } = await checkTestOwnership(ctx, answer.testId);
    if (!isOwner) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Get the question to know max score
    const question = await ctx.db.get(answer.questionId);
    if (!question) {
      throw new ConvexError({ message: "Question not found" });
    }

    // Get the test section to determine scoring mode
    const testSection = await ctx.db
      .query("testSection")
      .filter((q) => q.eq(q.field("_id"), question.referenceId))
      .first();

    if (!testSection) {
      throw new ConvexError({ message: "Test section not found" });
    }

    // Calculate max score based on scoring mode
    const scoringMode = testSection.scoringMode || "percentage";
    const maxScore = scoringMode === "point-based" && question.pointValue
      ? question.pointValue
      : 1;

    // Validate score
    if (args.manualScore < 0 || args.manualScore > maxScore) {
      throw new ConvexError({
        message: `Score must be between 0 and ${maxScore}`,
      });
    }

    // Get attempt to find participant
    const attempt = await ctx.db.get(answer.testAttemptId);
    if (!attempt) {
      throw new ConvexError({ message: "Attempt not found" });
    }

    // Check if grade already exists
    const existingGrade = await ctx.db
      .query("questionGrade")
      .withIndex("by_answer", (q) => q.eq("testAttemptAnswerId", args.testAttemptAnswerId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .first();

    const gradeData = {
      questionId: answer.questionId,
      participantId: attempt.participantId,
      testAttemptId: answer.testAttemptId,
      testAttemptAnswerId: args.testAttemptAnswerId,
      testId: answer.testId,
      manualScore: args.manualScore,
      autoScore: answer.isCorrect ? maxScore : 0,
      finalScore: args.manualScore, // Manual score overrides auto score
      maxScore,
      feedback: args.feedback,
      gradedBy: user,
      gradedAt: Date.now(),
      needsReview: args.needsReview || false,
      isOverridden: true,
    };

    if (existingGrade) {
      // Update existing grade
      await ctx.db.patch(existingGrade._id, gradeData);
      return { gradeId: existingGrade._id, updated: true };
    } else {
      // Create new grade
      const gradeId = await ctx.db.insert("questionGrade", gradeData);
      return { gradeId, updated: false };
    }
  },
});

// Get grading progress for a test
export const getGradingProgress = query({
  args: {
    testId: v.id("test"),
  },
  async handler(ctx, args) {
    const user = await getAuthUserId(ctx);
    if (!user) {
      return null;
    }

    const { isOwner } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner) {
      return null;
    }

    // Get all attempts
    const attempts = await ctx.db
      .query("testAttempt")
      .withIndex("by_test", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Get all answers
    const answers = await ctx.db
      .query("testAttemptAnswer")
      .withIndex("by_test", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Get all grades
    const grades = await ctx.db
      .query("questionGrade")
      .withIndex("by_test_participant", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    const totalAnswers = answers.length;
    const gradedAnswers = grades.length;
    const pendingAnswers = totalAnswers - gradedAnswers;

    return {
      totalAnswers,
      gradedAnswers,
      pendingAnswers,
      progress:
        totalAnswers > 0
          ? Math.round((gradedAnswers / totalAnswers) * 100)
          : 0,
    };
  },
});
