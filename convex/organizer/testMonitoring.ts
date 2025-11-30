import { ConvexError, v } from "convex/values";
import { query } from "../_generated/server";
import { checkTestOwnership } from "./test";

/**
 * Get real-time monitoring overview with stats and section distribution
 */
export const getMonitoringOverview = query({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    // Check ownership
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Get in-progress participants (started but not finished)
    const inProgressAttempts = await ctx.db
      .query("testAttempt")
      .withIndex("by_test", (q) => q.eq("testId", args.testId))
      .filter((q) =>
        q.and(
          q.lte(q.field("deletedAt"), 0),
          q.eq(q.field("finishedAt"), undefined)
        )
      )
      .collect();

    // Count unique participants who are in progress
    const inProgressParticipants = new Set(
      inProgressAttempts.map(a => a.participantId)
    );
    const activeCount = inProgressParticipants.size;

    // Get all attempts for this test
    const allAttempts = await ctx.db
      .query("testAttempt")
      .withIndex("by_test", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Group attempts by participant to find completed participants
    const participantAttempts = new Map<string, typeof allAttempts>();
    for (const attempt of allAttempts) {
      const pid = attempt.participantId;
      if (!participantAttempts.has(pid)) {
        participantAttempts.set(pid, []);
      }
      participantAttempts.get(pid)!.push(attempt);
    }

    // Get test sections to know total sections
    const sections = await ctx.db
      .query("testSection")
      .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    const totalSections = sections.length;

    // Count completed participants (all sections finished)
    let completedCount = 0;
    let totalProgress = 0;
    let totalTimeSpent = 0;
    let participantsWithTime = 0;

    for (const [, attempts] of participantAttempts) {
      const completedSections = attempts.filter((a) => a.finishedAt).length;
      const isCompleted = completedSections === totalSections;

      if (isCompleted) {
        completedCount++;
      }

      // Calculate progress percentage
      totalProgress += totalSections > 0 ? (completedSections / totalSections) * 100 : 0;

      // Calculate time spent for completed attempts
      for (const attempt of attempts) {
        if (attempt.finishedAt && attempt.startedAt) {
          totalTimeSpent += attempt.finishedAt - attempt.startedAt;
          participantsWithTime++;
        }
      }
    }

    const totalParticipants = participantAttempts.size;
    const averageProgress = totalParticipants > 0 ? totalProgress / totalParticipants : 0;
    const averageTime = participantsWithTime > 0 ? totalTimeSpent / participantsWithTime : 0;

    // Section distribution - count how many people are in each section
    const sectionDistribution = new Map<string, number>();
    for (const section of sections) {
      sectionDistribution.set(section._id, 0);
    }

    // Count participants per section based on in-progress attempts
    for (const attempt of inProgressAttempts) {
      if (attempt.testSectionId) {
        const currentCount = sectionDistribution.get(attempt.testSectionId) || 0;
        sectionDistribution.set(attempt.testSectionId, currentCount + 1);
      }
    }

    // Build section distribution array
    const sectionStats = sections.map((section) => ({
      sectionId: section._id,
      sectionTitle: section.title || "Untitled Section",
      participantCount: sectionDistribution.get(section._id) || 0,
    }));

    // Determine timer status
    let timerStatus: "not_started" | "running" | "paused" | "finished" = "not_started";
    const now = Date.now();

    if (test.finishedAt) {
      timerStatus = "finished";
    } else if (test.pausedAt) {
      timerStatus = "paused";
    } else if (test.isPublished && test.scheduledStartAt && test.scheduledStartAt <= now) {
      timerStatus = "running";
    } else if (test.isPublished && test.scheduledStartAt && test.scheduledStartAt > now) {
      timerStatus = "not_started";
    }

    return {
      activeCount,
      completedCount,
      totalParticipants,
      averageProgress: Math.round(averageProgress),
      averageTime: Math.round(averageTime),
      sectionDistribution: sectionStats,
      // Timer control data
      timer: {
        status: timerStatus,
        isPublished: test.isPublished,
        scheduledStartAt: test.scheduledStartAt,
        scheduledEndAt: test.scheduledEndAt,
        pausedAt: test.pausedAt,
        totalPausedDuration: test.totalPausedDuration || 0,
        finishedAt: test.finishedAt,
      },
    };
  },
});

/**
 * Get list of all participants with their current status and progress
 */
export const getActiveParticipants = query({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    // Check ownership
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Note: Presence data removed - using testAttempt for status tracking

    // Get all attempts
    const allAttempts = await ctx.db
      .query("testAttempt")
      .withIndex("by_test", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Get test sections
    const sections = await ctx.db
      .query("testSection")
      .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    const totalSections = sections.length;

    // Group attempts by participant
    const participantAttempts = new Map<string, typeof allAttempts>();
    for (const attempt of allAttempts) {
      const pid = attempt.participantId;
      if (!participantAttempts.has(pid)) {
        participantAttempts.set(pid, []);
      }
      participantAttempts.get(pid)!.push(attempt);
    }

    // Build participant list
    const participants = await Promise.all(
      Array.from(participantAttempts.entries()).map(async ([participantId, attempts]) => {
        // Get user data
        const userId = ctx.db.normalizeId("users", participantId);
        const user = userId ? await ctx.db.get(userId) : null;

        // Calculate progress
        const completedSections = attempts.filter((a) => a.finishedAt).length;
        const isCompleted = completedSections === totalSections;

        // Get current section from latest in-progress attempt
        const inProgressAttempt = attempts.find((a) => !a.finishedAt);
        const currentSectionId = inProgressAttempt?.testSectionId || null;
        const currentSection = currentSectionId
          ? sections.find((s) => s._id === currentSectionId)
          : null;

        // Calculate time elapsed (from first start to now or last finish)
        const startTimes = attempts.map((a) => a.startedAt).filter((t): t is number => typeof t === "number");
        const finishTimes = attempts.map((a) => a.finishedAt).filter((t): t is number => typeof t === "number");
        const firstStart = startTimes.length > 0 ? Math.min(...startTimes) : 0;
        const lastFinish =
          finishTimes.length > 0 ? Math.max(...finishTimes) : Date.now();

        const timeElapsed = firstStart > 0 ? lastFinish - firstStart : 0;

        return {
          participantId,
          name: user?.name || "Unknown",
          email: user?.email || "unknown@email.com",
          image: user?.image,
          isInProgress: !!inProgressAttempt,
          isCompleted,
          currentSection: currentSection?.title || null,
          currentSectionId: currentSectionId || null,
          completedSections,
          totalSections,
          timeElapsed,
          startedAt: inProgressAttempt?.startedAt || 0,
        };
      })
    );

    // Sort by in-progress status first, then by start time
    participants.sort((a, b) => {
      if (a.isInProgress && !b.isInProgress) return -1;
      if (!a.isInProgress && b.isInProgress) return 1;
      return b.startedAt - a.startedAt;
    });

    return participants;
  },
});

/**
 * Get detailed question-level progress for all participants
 * Used for GitHub-style tracker grid visualization
 */
export const getQuestionProgress = query({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    // Check ownership
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Get all sections with their order
    const sections = await ctx.db
      .query("testSection")
      .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Sort sections by order
    sections.sort((a, b) => (a.order || 0) - (b.order || 0));

    // Get all questions for these sections
    const questionsPromises = sections.map((section) =>
      ctx.db
        .query("question")
        .withIndex("by_reference_id", (q) => q.eq("referenceId", section._id))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect()
    );
    const questionsArrays = await Promise.all(questionsPromises);

    // Build section -> questions map
    const sectionQuestions = sections.map((section, idx) => {
      const questions = questionsArrays[idx].sort((a, b) => (a.order || 0) - (b.order || 0));
      return {
        sectionId: section._id,
        sectionTitle: section.title || "Untitled Section",
        sectionOrder: section.order || 0,
        questions: questions.map((q) => ({
          questionId: q._id,
          questionNumber: q.order || 0,
        })),
      };
    });

    // Get all attempts to identify participants
    const allAttempts = await ctx.db
      .query("testAttempt")
      .withIndex("by_test", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Get unique participant IDs
    const participantIds = Array.from(new Set(allAttempts.map((a) => a.participantId)));

    // Get user data for all participants
    const participants = await Promise.all(
      participantIds.map(async (participantId) => {
        const userId = ctx.db.normalizeId("users", participantId);
        const user = userId ? await ctx.db.get(userId) : null;
        return {
          participantId,
          name: user?.name || "Unknown",
          email: user?.email || "unknown@email.com",
          image: user?.image,
        };
      })
    );

    // Build attemptId -> participantId mapping
    const attemptToParticipant = new Map<string, string>();
    for (const attempt of allAttempts) {
      attemptToParticipant.set(attempt._id, attempt.participantId);
    }

    // Get all grades for this test
    const allGrades = await ctx.db
      .query("questionGrade")
      .withIndex("by_test_participant", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Build answer map: participantId -> questionId -> answer status
    const answerMap = new Map<string, Map<string, "correct" | "wrong" | "needs_review" | "unanswered">>();

    for (const grade of allGrades) {
      const participantId = grade.participantId;

      if (!answerMap.has(participantId)) {
        answerMap.set(participantId, new Map());
      }
      const participantAnswers = answerMap.get(participantId)!;

      // Determine status based on grade score and review status
      let status: "correct" | "wrong" | "needs_review" | "unanswered" = "unanswered";
      if (grade.needsReview === true) {
        // Essay/open-ended questions that need manual review
        status = "needs_review";
      } else if (grade.finalScore === grade.maxScore) {
        status = "correct";
      } else if (grade.finalScore !== undefined) {
        status = "wrong";
      }

      participantAnswers.set(grade.questionId, status);
    }

    // Build the grid data
    const grid = participants.map((participant) => {
      const participantAnswers = answerMap.get(participant.participantId) || new Map();

      const sections = sectionQuestions.map((section) => {
        const questions = section.questions.map((q) => ({
          questionId: q.questionId,
          status: participantAnswers.get(q.questionId) || "unanswered",
        }));

        return {
          sectionId: section.sectionId,
          questions,
        };
      });

      return {
        participant,
        sections,
      };
    });

    return {
      sections: sectionQuestions,
      grid,
    };
  },
});
