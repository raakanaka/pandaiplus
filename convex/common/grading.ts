import { internalMutation } from "../_generated/server";
import { v } from "convex/values";
import { internal } from "../_generated/api";
import { calculateAutoScore } from "./autoGrading";

/**
 * Recalculate grade for a specific answer
 * This is called whenever an answer is submitted/updated or when a question is modified
 *
 * Protects manual grades - never overwrites if isOverridden: true
 */
export const recalculateGrade = internalMutation({
  args: {
    testAttemptAnswerId: v.id("testAttemptAnswer"),
  },
  async handler(ctx, args) {
    // Get the answer
    const answer = await ctx.db.get(args.testAttemptAnswerId);
    if (!answer) {
      return { skipped: true, reason: "answer_not_found" };
    }

    // Get the question
    const question = await ctx.db.get(answer.questionId);
    if (!question) {
      return { skipped: true, reason: "question_not_found" };
    }

    // Get the test section
    const testSection = await ctx.db.get(answer.testSectionId);
    if (!testSection) {
      return { skipped: true, reason: "section_not_found" };
    }

    // Get the test attempt
    const testAttempt = await ctx.db.get(answer.testAttemptId);
    if (!testAttempt) {
      return { skipped: true, reason: "attempt_not_found" };
    }

    // Find existing grade
    const existingGrade = await ctx.db
      .query("questionGrade")
      .withIndex("by_answer", (q) => q.eq("testAttemptAnswerId", answer._id))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .first();

    // Skip if manually overridden (protect manual grades)
    if (existingGrade?.isOverridden) {
      return { skipped: true, reason: "manual_override" };
    }

    // Calculate new score
    const { autoScore, maxScore, needsReview } = calculateAutoScore(
      question,
      answer,
      testSection
    );

    // Prepare grade data
    const gradeData = {
      questionId: answer.questionId,
      participantId: testAttempt.participantId,
      testAttemptId: answer.testAttemptId,
      testAttemptAnswerId: answer._id,
      testId: answer.testId,
      autoScore,
      manualScore: undefined,
      finalScore: autoScore ?? 0,
      maxScore,
      needsReview,
      isOverridden: false,
      gradedAt: Date.now(),
    };

    if (existingGrade) {
      // Update existing grade
      await ctx.db.patch(existingGrade._id, gradeData);
      return { updated: true, gradeId: existingGrade._id };
    } else {
      // Create new grade
      const gradeId = await ctx.db.insert("questionGrade", gradeData);
      return { created: true, gradeId };
    }
  },
});

/**
 * Regrade all answers for a specific question
 * Used when organizer modifies question (changes correct answer, point values, etc.)
 *
 * Only recalculates auto-graded answers - protects manual grades
 */
export const regradeAllForQuestion = internalMutation({
  args: {
    questionId: v.id("question"),
  },
  async handler(ctx, args) {
    // Get all grades for this question
    const grades = await ctx.db
      .query("questionGrade")
      .withIndex("by_question", (q) => q.eq("questionId", args.questionId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    let regraded = 0;
    let skipped = 0;

    // Recalculate each grade
    for (const grade of grades) {
      const result = await ctx.runMutation(internal.common.grading.recalculateGrade, {
        testAttemptAnswerId: grade.testAttemptAnswerId,
      });

      if (result.updated || result.created) {
        regraded++;
      } else if (result.skipped) {
        skipped++;
      }
    }

    return {
      total: grades.length,
      regraded,
      skipped,
    };
  },
});
