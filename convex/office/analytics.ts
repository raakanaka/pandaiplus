import { query } from "../_generated/server";

// ============================================================================
// PRODUCT ANALYTICS - Things Umami can't track
// ============================================================================

/**
 * Get test analytics - completion rates, scores, question types
 */
export const getTestAnalytics = query({
  handler: async (ctx) => {
    // Get all tests
    const allTests = await ctx.db
      .query("test")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Get all attempts
    const allAttempts = await ctx.db.query("testAttempt").collect();

    // Calculate test status breakdown
    const now = Date.now();
    let activeTests = 0;
    let scheduledTests = 0;
    let draftTests = 0;
    let finishedTests = 0;

    for (const test of allTests) {
      if (!test.isPublished) {
        draftTests++;
      } else {
        // Check if actually active based on dates
        const startDate = test.scheduledStartAt || 0;
        const endDate = test.scheduledEndAt || Infinity;

        if (test.finishedAt) {
          finishedTests++;
        } else if (now < startDate) {
          scheduledTests++;
        } else if (now > endDate) {
          finishedTests++;
        } else {
          activeTests++;
        }
      }
    }

    // Calculate attempt stats
    const completedAttempts = allAttempts.filter((a) => a.finishedAt).length;
    const startedAttempts = allAttempts.filter((a) => a.startedAt && !a.finishedAt).length;
    const notStartedAttempts = allAttempts.length - completedAttempts - startedAttempts;

    // Calculate scores from questionGrade table
    const allGrades = await ctx.db.query("questionGrade").collect();

    // Group grades by attempt to calculate per-attempt scores
    const attemptScores = new Map<string, { total: number; max: number }>();
    for (const grade of allGrades) {
      const attemptId = grade.testAttemptId;
      const existing = attemptScores.get(attemptId) || { total: 0, max: 0 };
      existing.total += grade.finalScore;
      existing.max += grade.maxScore;
      attemptScores.set(attemptId, existing);
    }

    // Calculate average score and pass rate
    const gradedAttemptCount = attemptScores.size;
    let totalPercentage = 0;
    let passedAttempts = 0;
    let failedAttempts = 0;

    for (const [, scores] of attemptScores) {
      const percentage = scores.max > 0 ? (scores.total / scores.max) * 100 : 0;
      totalPercentage += percentage;
      if (percentage >= 60) {
        passedAttempts++;
      } else {
        failedAttempts++;
      }
    }

    const averageScore = gradedAttemptCount > 0 ? totalPercentage / gradedAttemptCount : 0;

    // Calculate average duration for completed attempts
    const attemptsWithDuration = allAttempts.filter((a) => a.startedAt && a.finishedAt);
    const totalDuration = attemptsWithDuration.reduce((sum, a) => {
      return sum + ((a.finishedAt || 0) - a.startedAt);
    }, 0);
    const avgDurationMs = attemptsWithDuration.length > 0 ? totalDuration / attemptsWithDuration.length : 0;
    const avgDurationMinutes = Math.round(avgDurationMs / (1000 * 60));

    return {
      tests: {
        total: allTests.length,
        active: activeTests,
        scheduled: scheduledTests,
        draft: draftTests,
        finished: finishedTests,
      },
      attempts: {
        total: allAttempts.length,
        completed: completedAttempts,
        inProgress: startedAttempts,
        notStarted: notStartedAttempts,
        completionRate: allAttempts.length > 0
          ? Math.round((completedAttempts / allAttempts.length) * 100)
          : 0,
      },
      scores: {
        average: Math.round(averageScore * 10) / 10,
        passed: passedAttempts,
        failed: failedAttempts,
        passRate: gradedAttemptCount > 0
          ? Math.round((passedAttempts / gradedAttemptCount) * 100)
          : 0,
      },
      duration: {
        averageMinutes: avgDurationMinutes,
      },
    };
  },
});

/**
 * Get question type distribution
 */
export const getQuestionAnalytics = query({
  handler: async (ctx) => {
    const allQuestions = await ctx.db
      .query("question")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Count by type
    const typeCount: Record<string, number> = {};
    for (const q of allQuestions) {
      const type = q.type || "unknown";
      typeCount[type] = (typeCount[type] || 0) + 1;
    }

    // Convert to array and sort by count
    const distribution = Object.entries(typeCount)
      .map(([type, count]) => ({
        type,
        count,
        percentage: allQuestions.length > 0
          ? Math.round((count / allQuestions.length) * 100)
          : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      total: allQuestions.length,
      distribution,
    };
  },
});

/**
 * Get AI usage analytics
 */
export const getAIUsageAnalytics = query({
  handler: async (ctx) => {
    // Get all organization usage records
    const allUsage = await ctx.db.query("organizationUsage").collect();

    // Sum up AI usage
    let totalQuestionGeneration = 0;
    let totalTranslation = 0;
    let totalOptions = 0;
    let totalAnalysis = 0;

    for (const usage of allUsage) {
      totalQuestionGeneration += usage.aiQuestionGeneration || 0;
      totalTranslation += usage.aiTranslation || 0;
      totalOptions += usage.aiOptions || 0;
      totalAnalysis += usage.aiAnalysis || 0;
    }

    const totalAI = totalQuestionGeneration + totalTranslation + totalOptions + totalAnalysis;

    return {
      total: totalAI,
      breakdown: [
        {
          type: "Question Generation",
          count: totalQuestionGeneration,
          percentage: totalAI > 0 ? Math.round((totalQuestionGeneration / totalAI) * 100) : 0,
        },
        {
          type: "Translation",
          count: totalTranslation,
          percentage: totalAI > 0 ? Math.round((totalTranslation / totalAI) * 100) : 0,
        },
        {
          type: "Options Generation",
          count: totalOptions,
          percentage: totalAI > 0 ? Math.round((totalOptions / totalAI) * 100) : 0,
        },
        {
          type: "Analysis",
          count: totalAnalysis,
          percentage: totalAI > 0 ? Math.round((totalAnalysis / totalAI) * 100) : 0,
        },
      ].filter((b) => b.count > 0),
    };
  },
});

/**
 * Get growth metrics - month over month comparisons
 */
export const getGrowthMetrics = query({
  handler: async (ctx) => {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
    const lastMonthEnd = thisMonthStart - 1;

    // Organizations
    const allOrgs = await ctx.db
      .query("organization")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const orgsThisMonth = allOrgs.filter((o) => o._creationTime >= thisMonthStart).length;
    const orgsLastMonth = allOrgs.filter(
      (o) => o._creationTime >= lastMonthStart && o._creationTime <= lastMonthEnd
    ).length;

    // Users
    const allUsers = await ctx.db.query("users").collect();
    const usersThisMonth = allUsers.filter((u) => u._creationTime >= thisMonthStart).length;
    const usersLastMonth = allUsers.filter(
      (u) => u._creationTime >= lastMonthStart && u._creationTime <= lastMonthEnd
    ).length;

    // Tests
    const allTests = await ctx.db
      .query("test")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const testsThisMonth = allTests.filter((t) => t._creationTime >= thisMonthStart).length;
    const testsLastMonth = allTests.filter(
      (t) => t._creationTime >= lastMonthStart && t._creationTime <= lastMonthEnd
    ).length;

    // Attempts
    const allAttempts = await ctx.db.query("testAttempt").collect();
    const attemptsThisMonth = allAttempts.filter((a) => a._creationTime >= thisMonthStart).length;
    const attemptsLastMonth = allAttempts.filter(
      (a) => a._creationTime >= lastMonthStart && a._creationTime <= lastMonthEnd
    ).length;

    // Calculate growth percentages
    const calcGrowth = (current: number, previous: number): number => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    return {
      organizations: {
        thisMonth: orgsThisMonth,
        lastMonth: orgsLastMonth,
        growth: calcGrowth(orgsThisMonth, orgsLastMonth),
        total: allOrgs.length,
      },
      users: {
        thisMonth: usersThisMonth,
        lastMonth: usersLastMonth,
        growth: calcGrowth(usersThisMonth, usersLastMonth),
        total: allUsers.length,
      },
      tests: {
        thisMonth: testsThisMonth,
        lastMonth: testsLastMonth,
        growth: calcGrowth(testsThisMonth, testsLastMonth),
        total: allTests.length,
      },
      attempts: {
        thisMonth: attemptsThisMonth,
        lastMonth: attemptsLastMonth,
        growth: calcGrowth(attemptsThisMonth, attemptsLastMonth),
        total: allAttempts.length,
      },
    };
  },
});

/**
 * Get recent activity - latest actions across the platform
 */
export const getRecentActivity = query({
  handler: async (ctx) => {
    // Get recent tests
    const recentTests = await ctx.db
      .query("test")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .order("desc")
      .take(5);

    // Get recent attempts
    const recentAttempts = await ctx.db
      .query("testAttempt")
      .order("desc")
      .take(5);

    // Get recent organizations
    const recentOrgs = await ctx.db
      .query("organization")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .order("desc")
      .take(5);

    // Combine and format as activity feed
    const activities: Array<{
      type: "test_created" | "attempt_completed" | "org_created";
      title: string;
      subtitle: string;
      timestamp: number;
    }> = [];

    for (const test of recentTests) {
      activities.push({
        type: "test_created",
        title: `Test created: ${test.title}`,
        subtitle: test.isPublished ? "Published" : "Draft",
        timestamp: test._creationTime,
      });
    }

    for (const attempt of recentAttempts) {
      if (attempt.finishedAt) {
        const test = await ctx.db.get(attempt.testId);
        activities.push({
          type: "attempt_completed",
          title: `Attempt completed`,
          subtitle: test?.title || "Unknown test",
          timestamp: attempt.finishedAt,
        });
      }
    }

    for (const org of recentOrgs) {
      activities.push({
        type: "org_created",
        title: `Organization created: ${org.name}`,
        subtitle: org.type || "Organization",
        timestamp: org._creationTime,
      });
    }

    // Sort by timestamp and take latest 10
    activities.sort((a, b) => b.timestamp - a.timestamp);

    return activities.slice(0, 10);
  },
});
