import { v } from "convex/values";
import { query } from "../_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { canShowResults } from "../common/autoGrading";

// Get participant's own test results
export const getMyResults = query({
  args: {
    testId: v.id("test"),
  },
  async handler(ctx, args) {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    // Get participant details
    const participant = await ctx.db.get(userId);
    
    // Get test information
    const test = await ctx.db.get(args.testId);
    if (!test) {
      return null;
    }

    // Get organization information
    const organization = await ctx.db.get(test.organizationId);

    // Get all my test attempts for this test
    const myAttempts = await ctx.db
      .query("testAttempt")
      .withIndex("by_participant_test", (q) => 
        q.eq("participantId", userId).eq("testId", args.testId)
      )
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    if (myAttempts.length === 0) {
      return null;
    }

    // Get all test sections for this test
    const testSections = await ctx.db
      .query("testSection")
      .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    let totalScore = 0;
    let maxPossibleScore = 0;
    let allCompleted = true;
    let hasQuestionsNeedingReview = false;
    const sectionResults = [];

    // Get all grades for this participant's test
    const allGrades = await ctx.db
      .query("questionGrade")
      .withIndex("by_test_participant", (q) =>
        q.eq("testId", args.testId).eq("participantId", userId)
      )
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Check if any questions need review
    hasQuestionsNeedingReview = !canShowResults(allGrades);

    // Check if results are released by organizer (default to true for backward compatibility)
    const resultsReleased = test.resultsReleased ?? true;

    // If results are not released, return limited info
    if (!resultsReleased) {
      return {
        testId: args.testId,
        totalScore: 0,
        maxPossibleScore: 0,
        percentage: 0,
        isCompleted: allCompleted && myAttempts.length === testSections.length,
        sectionsCount: testSections.length,
        completedSectionsCount: myAttempts.filter(a => a.finishedAt).length,
        sections: [],
        grade: "-",
        hasQuestionsNeedingReview: false,
        canShowResults: false,
        resultsLocked: true,
        resultsLockedMessage: "Results are not yet available. The organizer will release them when ready.",
        participant: {
          name: participant?.name || "Anonymous",
          email: participant?.email || null,
          id: userId,
        },
        test: {
          title: test.title,
          description: test.description || null,
          type: test.type,
          heldAt: test.heldAt || null,
          createdAt: test._creationTime,
        },
        organization: {
          name: organization?.name || "Unknown Organization",
        },
      };
    }

    // Calculate results for each section
    for (const attempt of myAttempts) {
      if (!attempt.finishedAt) {
        allCompleted = false;
        continue;
      }

      // Get questions for this section
      const questions = await ctx.db
        .query("question")
        .withIndex("by_reference_id", (q) => q.eq("referenceId", attempt.testSectionId))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect();

      // Get my answers for this attempt
      const answers = await ctx.db
        .query("testAttemptAnswer")
        .withIndex("by_attempt", (q) => q.eq("testAttemptId", attempt._id))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect();

      // Calculate section score
      let sectionScore = 0;
      let sectionMaxScore = 0;
      const questionResults = [];

      for (const question of questions.sort((a, b) => a.order - b.order)) {
        const answer = answers.find(a => a.questionId === question._id);
        const grade = allGrades.find(g => g.questionId === question._id);

        // Use grade data (should always exist after test is finished)
        const finalScore = grade?.finalScore ?? 0;
        const maxScore = grade?.maxScore ?? 1;

        sectionMaxScore += maxScore;
        sectionScore += finalScore;

        questionResults.push({
          questionId: question._id,
          question: question.question,
          type: question.type,
          options: question.options, // Show correct answers for review
          myAnswer: answer ? {
            answerText: answer.answerText,
            answerOptions: answer.answerOptions,
          } : null,
          isCorrect: grade ? grade.finalScore === grade.maxScore : false, // Derived from score
          pointValue: maxScore,
          scoreEarned: finalScore,
        });
      }

      totalScore += sectionScore;
      maxPossibleScore += sectionMaxScore;

      const section = testSections.find(s => s._id === attempt.testSectionId);
      sectionResults.push({
        sectionId: attempt.testSectionId,
        sectionTitle: section?.title || "Untitled Section",
        score: sectionScore,
        maxScore: sectionMaxScore,
        percentage: sectionMaxScore > 0 ? Math.round((sectionScore / sectionMaxScore) * 100) : 0,
        completedAt: attempt.finishedAt,
        duration: attempt.finishedAt - attempt.startedAt,
        questions: questionResults,
      });
    }

    const overallPercentage = maxPossibleScore > 0 ? Math.round((totalScore / maxPossibleScore) * 100) : 0;

    return {
      testId: args.testId,
      totalScore,
      maxPossibleScore,
      percentage: overallPercentage,
      isCompleted: allCompleted && myAttempts.length === testSections.length,
      sectionsCount: testSections.length,
      completedSectionsCount: myAttempts.filter(a => a.finishedAt).length,
      sections: sectionResults,
      grade: getLetterGrade(overallPercentage),
      // Result visibility control
      hasQuestionsNeedingReview,
      canShowResults: !hasQuestionsNeedingReview,
      resultsLocked: false,
      // Participant details
      participant: {
        name: participant?.name || "Anonymous",
        email: participant?.email || null,
        id: userId,
      },
      // Test information
      test: {
        title: test.title,
        description: test.description || null,
        type: test.type,
        heldAt: test.heldAt || null,
        createdAt: test._creationTime,
      },
      // Organization information
      organization: {
        name: organization?.name || "Unknown Organization",
      },
    };
  },
});

// Helper function to determine letter grade
function getLetterGrade(percentage: number): string {
  if (percentage >= 90) return "A";
  if (percentage >= 80) return "B";
  if (percentage >= 70) return "C";
  if (percentage >= 60) return "D";
  return "F";
}

// Get participant's test history for an organization
export const getMyTestHistory = query({
  args: {
    organizationId: v.id("organization"),
    limit: v.optional(v.number()),
  },
  async handler(ctx, args) {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const limit = args.limit ?? 20;

    // Get all tests for this organization
    const orgTests = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q) =>
        q.eq("organizationId", args.organizationId)
      )
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // For each test, check if participant has completed attempts
    const testHistory = [];

    for (const test of orgTests) {
      // Get participant's attempts for this test
      const attempts = await ctx.db
        .query("testAttempt")
        .withIndex("by_participant_test", (q) =>
          q.eq("participantId", userId).eq("testId", test._id)
        )
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect();

      const completedAttempts = attempts.filter((a) => a.finishedAt);
      if (completedAttempts.length === 0) continue; // Skip if not completed

      // Get test sections to check if fully completed
      const testSections = await ctx.db
        .query("testSection")
        .withIndex("by_test_id", (q) => q.eq("testId", test._id))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect();

      const isFullyCompleted = completedAttempts.length >= testSections.length;
      const latestCompletedAt = Math.max(
        ...completedAttempts.map((a) => a.finishedAt || 0)
      );

      // Calculate score and build section results
      let totalScore = 0;
      let maxPossibleScore = 0;
      let totalCorrect = 0;
      let totalQuestions = 0;
      const sections = [];

      for (const attempt of completedAttempts) {
        const section = testSections.find((s) => s._id === attempt.testSectionId);

        // Get ALL questions for this section (not just graded ones)
        const sectionQuestions = await ctx.db
          .query("question")
          .withIndex("by_reference_id", (q) => q.eq("referenceId", attempt.testSectionId))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .collect();

        const grades = await ctx.db
          .query("questionGrade")
          .withIndex("by_test_attempt", (q) => q.eq("testAttemptId", attempt._id))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .collect();

        let sectionScore = 0;
        let sectionMaxScore = 0;
        let sectionCorrect = 0;

        // Calculate max score from ALL questions, score from grades
        for (const question of sectionQuestions) {
          const grade = grades.find((g) => g.questionId === question._id);
          const questionMaxScore = grade?.maxScore ?? question.pointValue ?? 1;
          sectionMaxScore += questionMaxScore;

          if (grade) {
            sectionScore += grade.finalScore ?? 0;
            if (grade.finalScore === grade.maxScore) {
              sectionCorrect++;
            }
          }
          // Unanswered questions: score stays 0, not counted as correct
        }

        totalScore += sectionScore;
        maxPossibleScore += sectionMaxScore;
        totalCorrect += sectionCorrect;
        totalQuestions += sectionQuestions.length;

        const sectionPercentage = sectionMaxScore > 0
          ? Math.round((sectionScore / sectionMaxScore) * 100)
          : 0;

        sections.push({
          sectionId: attempt.testSectionId,
          sectionTitle: section?.title || "Untitled Section",
          order: section?.order ?? 0,
          score: sectionScore,
          maxScore: sectionMaxScore,
          percentage: sectionPercentage,
          grade: getLetterGrade(sectionPercentage),
          correct: sectionCorrect,
          total: sectionQuestions.length,
          completedAt: attempt.finishedAt,
          duration: attempt.finishedAt && attempt.startedAt
            ? attempt.finishedAt - attempt.startedAt
            : 0,
        });
      }

      // Sort sections by order
      sections.sort((a, b) => a.order - b.order);

      const percentage =
        maxPossibleScore > 0
          ? Math.round((totalScore / maxPossibleScore) * 100)
          : 0;

      testHistory.push({
        testId: test._id,
        testTitle: test.title || "Untitled Test",
        percentage,
        grade: getLetterGrade(percentage),
        totalScore,
        maxPossibleScore,
        totalCorrect,
        totalQuestions,
        completedAt: latestCompletedAt,
        isFullyCompleted,
        sectionsCount: testSections.length,
        completedSectionsCount: completedAttempts.length,
        sections,
      });
    }

    // Sort by completion date (newest first) and limit
    testHistory.sort((a, b) => b.completedAt - a.completedAt);
    return testHistory.slice(0, limit);
  },
});

// Get quick summary of participant's results (for dashboard/list view)
export const getMyResultsSummary = query({
  args: {
    testId: v.id("test"),
  },
  async handler(ctx, args) {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    // Get all my test attempts for this test
    const myAttempts = await ctx.db
      .query("testAttempt")
      .withIndex("by_participant_test", (q) => 
        q.eq("participantId", userId).eq("testId", args.testId)
      )
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    if (myAttempts.length === 0) {
      return null;
    }

    // Get test info
    const test = await ctx.db.get(args.testId);
    if (!test) {
      return null;
    }

    const testSections = await ctx.db
      .query("testSection")
      .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    const completedAttempts = myAttempts.filter(a => a.finishedAt);
    const isCompleted = completedAttempts.length === testSections.length;
    const latestCompletedAt = Math.max(...completedAttempts.map(a => a.finishedAt || 0));

    // Score calculation from ALL questions (not just graded ones)
    let totalScore = 0;
    let maxPossibleScore = 0;

    for (const attempt of completedAttempts) {
      // Get ALL questions for this section
      const sectionQuestions = await ctx.db
        .query("question")
        .withIndex("by_reference_id", (q) => q.eq("referenceId", attempt.testSectionId))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect();

      const grades = await ctx.db
        .query("questionGrade")
        .withIndex("by_test_attempt", (q) => q.eq("testAttemptId", attempt._id))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect();

      // Calculate from ALL questions
      for (const question of sectionQuestions) {
        const grade = grades.find((g) => g.questionId === question._id);
        const questionMaxScore = grade?.maxScore ?? question.pointValue ?? 1;
        maxPossibleScore += questionMaxScore;
        totalScore += grade?.finalScore ?? 0;
      }
    }

    const percentage = maxPossibleScore > 0 ? Math.round((totalScore / maxPossibleScore) * 100) : 0;

    return {
      testId: args.testId,
      testTitle: test.title,
      totalScore,
      maxPossibleScore,
      percentage,
      grade: getLetterGrade(percentage),
      isCompleted,
      completedAt: isCompleted ? latestCompletedAt : undefined,
      sectionsCount: testSections.length,
      completedSectionsCount: completedAttempts.length,
    };
  },
});