import { ConvexError, v } from "convex/values";
import { query } from "../_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// ============================================================================
// TYPES
// ============================================================================

type TrendDirection = "up" | "down" | "neutral";
type TrendData = { value: number; direction: TrendDirection };
type TestStatus = "draft" | "active" | "scheduled" | "finished";

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get current user's organization context
 * Throws if not authenticated or no organization selected
 */
async function getCurrentOrganizationContext(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new ConvexError({ message: "Not authenticated" });
  }

  const user = await ctx.db.get(userId);
  if (!user) {
    throw new ConvexError({ message: "User not found" });
  }

  const organizationId = user.selectedOrganizationId;
  if (!organizationId) {
    throw new ConvexError({ message: "No organization selected" });
  }

  const organizerId = user.selectedOrganizerId;
  if (!organizerId) {
    throw new ConvexError({ message: "No organizer found" });
  }

  return { userId, organizationId, organizerId };
}

/**
 * Determine test status based on timestamps and publication state
 */
function getTestStatus(test: any, now: number): TestStatus {
  const { isPublished, scheduledStartAt, scheduledEndAt, finishedAt } = test;

  if (finishedAt || (scheduledEndAt && now > scheduledEndAt)) {
    return "finished";
  } else if (isPublished && scheduledStartAt && scheduledStartAt > now) {
    return "scheduled";
  } else if (isPublished && (!scheduledStartAt || scheduledStartAt <= now)) {
    return "active";
  }

  return "draft";
}

/**
 * Calculate trend direction and percentage change
 */
function calculateTrend(current: number, previous: number): TrendData {
  if (previous === 0) {
    return { value: 0, direction: "neutral" };
  }

  const percentChange = ((current - previous) / previous) * 100;
  const roundedChange = Math.abs(Math.round(percentChange));

  let direction: TrendDirection = "neutral";
  if (percentChange > 1) {
    direction = "up";
  } else if (percentChange < -1) {
    direction = "down";
  }

  return { value: roundedChange, direction };
}

/**
 * Format milliseconds into human-readable time remaining
 */
function formatTimeRemaining(endTime: number | undefined, now: number): string | null {
  if (!endTime || endTime <= now) {
    return null;
  }

  const diff = endTime - now;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

/**
 * Calculate days until a future timestamp
 */
function calculateDaysUntil(futureTime: number, now: number): number {
  const diff = futureTime - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Get start date timestamp based on time range
 */
function getDateRangeFilter(timeRange: "7" | "30" | "90" | "all"): number {
  const now = Date.now();

  switch (timeRange) {
    case "7":
      return now - 7 * 24 * 60 * 60 * 1000;
    case "30":
      return now - 30 * 24 * 60 * 60 * 1000;
    case "90":
      return now - 90 * 24 * 60 * 60 * 1000;
    case "all":
      return 0; // Beginning of time
  }
}

/**
 * Format date to YYYY-MM-DD string
 */
function formatDateKey(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toISOString().split("T")[0];
}

/**
 * Calculate average score from question grades
 * Only includes questions where finalScore is set (graded)
 */
async function calculateAverageScore(
  ctx: any,
  testAttemptIds: string[]
): Promise<number | null> {
  if (testAttemptIds.length === 0) return null;

  let totalScore = 0;
  let totalMaxScore = 0;

  for (const attemptId of testAttemptIds) {
    const grades = await ctx.db
      .query("questionGrade")
      .withIndex("by_test_attempt", (q: any) => q.eq("testAttemptId", attemptId))
      .filter((q: any) => q.neq(q.field("finalScore"), undefined))
      .collect();

    for (const grade of grades) {
      if (grade.finalScore !== undefined && grade.maxScore) {
        totalScore += grade.finalScore;
        totalMaxScore += grade.maxScore;
      }
    }
  }

  if (totalMaxScore === 0) return null;
  return Math.round((totalScore / totalMaxScore) * 100);
}

// ============================================================================
// QUERIES
// ============================================================================

/**
 * Get dashboard overview statistics with trend indicators
 */
export const getDashboardStats = query({
  args: {
    timeRange: v.union(
      v.literal("7"),
      v.literal("30"),
      v.literal("90"),
      v.literal("all")
    ),
  },
  handler: async (ctx, args) => {
    const { organizationId } = await getCurrentOrganizationContext(ctx);
    const now = Date.now();

    // Get current period start date
    const currentPeriodStart = getDateRangeFilter(args.timeRange);

    // Calculate previous period range (same duration)
    let previousPeriodStart = 0;
    let previousPeriodEnd = currentPeriodStart;

    if (args.timeRange !== "all") {
      const periodDuration = now - currentPeriodStart;
      previousPeriodStart = currentPeriodStart - periodDuration;
    }

    // Fetch all tests for organization (not deleted)
    const allTests = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q: any) =>
        q.eq("organizationId", organizationId)
      )
      .filter((q: any) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // ========== CURRENT PERIOD STATS ==========

    // Total tests in current period
    const currentTests = allTests.filter(
      (test) =>
        test._creationTime >= currentPeriodStart &&
        test._creationTime <= now
    );

    // Active tests (published, started, not finished)
    const currentActiveTests = allTests.filter((test) => {
      const status = getTestStatus(test, now);
      return status === "active";
    });

    // Get all test attempts in current period
    const currentAttempts = await ctx.db
      .query("testAttempt")
      .filter((q: any) =>
        q.and(
          q.gte(q.field("startedAt"), currentPeriodStart),
          q.lte(q.field("startedAt"), now),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .collect();

    // Filter attempts for organization's tests
    const orgTestIds = new Set(allTests.map((t) => t._id));
    const currentOrgAttempts = currentAttempts.filter((a) =>
      orgTestIds.has(a.testId)
    );

    // Count unique participants
    const currentParticipants = new Set(
      currentOrgAttempts.map((a) => a.participantId)
    ).size;

    // Calculate average score (only graded questions)
    const currentAvgScore = await calculateAverageScore(
      ctx,
      currentOrgAttempts.map((a) => a._id)
    );

    // ========== PREVIOUS PERIOD STATS ==========

    let previousTests: any[] = [];
    let previousActiveTests: any[] = [];
    let previousOrgAttempts: any[] = [];
    let previousParticipants = 0;
    let previousAvgScore: number | null = null;

    if (args.timeRange !== "all") {
      // Total tests in previous period
      previousTests = allTests.filter(
        (test) =>
          test._creationTime >= previousPeriodStart &&
          test._creationTime < previousPeriodEnd
      );

      // Active tests at end of previous period
      previousActiveTests = allTests.filter((test) => {
        const status = getTestStatus(test, previousPeriodEnd);
        return status === "active";
      });

      // Get all test attempts in previous period
      const prevAttempts = await ctx.db
        .query("testAttempt")
        .filter((q: any) =>
          q.and(
            q.gte(q.field("startedAt"), previousPeriodStart),
            q.lt(q.field("startedAt"), previousPeriodEnd),
            q.eq(q.field("deletedAt"), undefined)
          )
        )
        .collect();

      previousOrgAttempts = prevAttempts.filter((a) => orgTestIds.has(a.testId));

      previousParticipants = new Set(
        previousOrgAttempts.map((a) => a.participantId)
      ).size;

      previousAvgScore = await calculateAverageScore(
        ctx,
        previousOrgAttempts.map((a) => a._id)
      );
    }

    // ========== CALCULATE TRENDS ==========

    const trends = {
      totalTests: calculateTrend(currentTests.length, previousTests.length),
      activeTests: calculateTrend(
        currentActiveTests.length,
        previousActiveTests.length
      ),
      totalParticipants: calculateTrend(
        currentParticipants,
        previousParticipants
      ),
      avgScore: calculateTrend(
        currentAvgScore || 0,
        previousAvgScore || 0
      ),
    };

    return {
      totalTests: currentTests.length,
      activeTests: currentActiveTests.length,
      totalParticipants: currentParticipants,
      avgScore: currentAvgScore || 0,
      trends,
    };
  },
});

/**
 * Get chart data for performance trends
 * Returns daily average scores and attempt counts
 */
export const getDashboardChartData = query({
  args: {
    timeRange: v.union(
      v.literal("7"),
      v.literal("30"),
      v.literal("90"),
      v.literal("all")
    ),
  },
  handler: async (ctx, args) => {
    const { organizationId } = await getCurrentOrganizationContext(ctx);
    const now = Date.now();
    const startDate = getDateRangeFilter(args.timeRange);

    // Fetch all organization tests
    const allTests = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q: any) =>
        q.eq("organizationId", organizationId)
      )
      .filter((q: any) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const orgTestIds = new Set(allTests.map((t) => t._id));

    // Fetch all test attempts in date range
    const attempts = await ctx.db
      .query("testAttempt")
      .filter((q: any) =>
        q.and(
          q.gte(q.field("finishedAt"), startDate),
          q.lte(q.field("finishedAt"), now),
          q.neq(q.field("finishedAt"), undefined),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .collect();

    // Filter for organization's tests
    const orgAttempts = attempts.filter((a) => orgTestIds.has(a.testId));

    // Group attempts by date
    const dateMap = new Map<
      string,
      { attempts: string[]; count: number }
    >();

    for (const attempt of orgAttempts) {
      if (!attempt.finishedAt) continue;

      const dateKey = formatDateKey(attempt.finishedAt);
      const existing = dateMap.get(dateKey);

      if (existing) {
        existing.attempts.push(attempt._id);
        existing.count++;
      } else {
        dateMap.set(dateKey, {
          attempts: [attempt._id],
          count: 1,
        });
      }
    }

    // Calculate average scores for each date
    const chartData = [];

    for (const [date, data] of dateMap.entries()) {
      const avgScore = await calculateAverageScore(ctx, data.attempts);

      chartData.push({
        date,
        avgScore: avgScore || 0,
        attempts: data.count,
      });
    }

    // Sort by date ascending
    chartData.sort((a, b) => a.date.localeCompare(b.date));

    // Fill in missing dates with zero values
    let filledData: Array<{ date: string; avgScore: number; attempts: number }> = [];

    if (chartData.length > 0) {
      const firstDate = new Date(chartData[0].date);
      const lastDate = new Date(chartData[chartData.length - 1].date);
      const dayMillis = 24 * 60 * 60 * 1000;

      for (
        let d = new Date(firstDate);
        d <= lastDate;
        d = new Date(d.getTime() + dayMillis)
      ) {
        const dateKey = formatDateKey(d.getTime());
        const existing = chartData.find((item) => item.date === dateKey);

        filledData.push(
          existing || { date: dateKey, avgScore: 0, attempts: 0 }
        );
      }
    } else {
      return chartData;
    }

    // Apply 7-day Simple Moving Average (SMA)
    const smoothedData = filledData.map((item, index) => {
      // Calculate MA using current day + previous 6 days (7 total)
      const startIndex = Math.max(0, index - 6);
      const window = filledData.slice(startIndex, index + 1);

      // Calculate average score (skip zeros for more accurate MA)
      const nonZeroScores = window.filter((d) => d.avgScore > 0);
      const avgScore = nonZeroScores.length > 0
        ? Math.round(
            nonZeroScores.reduce((sum, d) => sum + d.avgScore, 0) /
              nonZeroScores.length
          )
        : 0;

      // Calculate average attempts (include all days)
      const attempts = Math.round(
        window.reduce((sum, d) => sum + d.attempts, 0) / window.length
      );

      return {
        date: item.date,
        avgScore,
        attempts,
      };
    });

    return smoothedData;
  },
});

/**
 * Get active tests with participant counts and time remaining
 * Limited to 10 most recent active tests
 */
export const getActiveTests = query({
  args: {},
  handler: async (ctx) => {
    const { organizationId } = await getCurrentOrganizationContext(ctx);
    const now = Date.now();

    // Fetch published tests for organization
    const tests = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q: any) =>
        q.eq("organizationId", organizationId)
      )
      .filter((q: any) =>
        q.and(
          q.eq(q.field("isPublished"), true),
          q.eq(q.field("deletedAt"), undefined),
          q.eq(q.field("finishedAt"), undefined)
        )
      )
      .collect();

    // Filter for active tests
    const activeTests = tests
      .filter((test) => {
        const status = getTestStatus(test, now);
        return status === "active";
      })
      .slice(0, 10); // Limit to 10

    // Enrich with participant counts and time remaining
    const enrichedTests = await Promise.all(
      activeTests.map(async (test) => {
        // Count in-progress participants (started but not finished)
        const inProgressAttempts = await ctx.db
          .query("testAttempt")
          .withIndex("by_test", (q: any) => q.eq("testId", test._id))
          .filter((q: any) =>
            q.and(
              q.eq(q.field("deletedAt"), undefined),
              q.eq(q.field("finishedAt"), undefined)
            )
          )
          .collect();

        // Count unique participants
        const uniqueParticipants = new Set(
          inProgressAttempts.map(a => a.participantId)
        );

        const timeRemaining = formatTimeRemaining(test.scheduledEndAt, now);

        return {
          id: test._id,
          name: test.title,
          participants: uniqueParticipants.size,
          timeRemaining,
          status: "active" as const,
        };
      })
    );

    return enrichedTests;
  },
});

/**
 * Get upcoming scheduled tests
 * Limited to 10 soonest tests
 */
export const getUpcomingTests = query({
  args: {},
  handler: async (ctx) => {
    const { organizationId } = await getCurrentOrganizationContext(ctx);
    const now = Date.now();

    // Fetch published tests that are scheduled in the future
    const tests = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q: any) =>
        q.eq("organizationId", organizationId)
      )
      .filter((q: any) =>
        q.and(
          q.eq(q.field("isPublished"), true),
          q.gt(q.field("scheduledStartAt"), now),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .collect();

    // Sort by scheduledStartAt and take first 10
    const upcomingTests = tests
      .sort((a, b) => (a.scheduledStartAt || 0) - (b.scheduledStartAt || 0))
      .slice(0, 10);

    // Enrich with registration counts
    const enrichedTests = await Promise.all(
      upcomingTests.map(async (test) => {
        // Count registered participants from testSession
        const sessions = await ctx.db
          .query("testSession")
          .withIndex("by_test_id", (q: any) => q.eq("testId", test._id))
          .collect();

        const uniqueParticipants = new Set(
          sessions.map((s) => s.participantId)
        ).size;

        const scheduledDate = test.scheduledStartAt
          ? new Date(test.scheduledStartAt).toISOString().split("T")[0]
          : "";

        const scheduledTime = test.scheduledStartAt
          ? new Date(test.scheduledStartAt).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })
          : "";

        const daysUntil = test.scheduledStartAt
          ? calculateDaysUntil(test.scheduledStartAt, now)
          : 0;

        return {
          id: test._id,
          name: test.title,
          scheduledDate,
          scheduledTime,
          daysUntil,
          registered: uniqueParticipants,
        };
      })
    );

    return enrichedTests;
  },
});

/**
 * Get recent finished tests with stats
 * Limited to 25 most recent, sorted by finish date descending
 */
export const getRecentTests = query({
  args: {},
  handler: async (ctx) => {
    const { organizationId } = await getCurrentOrganizationContext(ctx);
    const now = Date.now();

    // Fetch tests for organization
    const allTests = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q: any) =>
        q.eq("organizationId", organizationId)
      )
      .filter((q: any) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Filter for finished tests only
    const finishedTests = allTests.filter((test) => {
      const status = getTestStatus(test, now);
      return status === "finished";
    });

    // Enrich with stats
    const enrichedTests = await Promise.all(
      finishedTests.map(async (test) => {
        // Count participants from test attempts
        const attempts = await ctx.db
          .query("testAttempt")
          .withIndex("by_test", (q: any) => q.eq("testId", test._id))
          .filter((q: any) => q.eq(q.field("deletedAt"), undefined))
          .collect();

        const participantCount = new Set(
          attempts.map((a) => a.participantId)
        ).size;

        // Calculate average score
        const avgScore = await calculateAverageScore(
          ctx,
          attempts.map((a) => a._id)
        );

        const finishDate =
          test.finishedAt ||
          test.scheduledEndAt ||
          test._creationTime;

        return {
          id: test._id,
          name: test.title,
          status: "finished" as const,
          date: new Date(finishDate).toISOString().split("T")[0],
          dateTimestamp: finishDate,
          participants: participantCount,
          avgScore,
        };
      })
    );

    // Sort by finish date descending (newest first)
    enrichedTests.sort((a, b) => b.dateTimestamp - a.dateTimestamp);

    // Return only first 25
    return enrichedTests.slice(0, 25).map((test) => ({
      id: test.id,
      name: test.name,
      status: test.status,
      date: test.date,
      participants: test.participants,
      avgScore: test.avgScore,
    }));
  },
});

// ============================================================================
// NEW DASHBOARD QUERIES - ACTION-ORIENTED
// ============================================================================

/**
 * Get count of pending reviews (questions needing manual grading)
 * Returns total count and breakdown by test
 */
export const getPendingReviewCount = query({
  args: {},
  handler: async (ctx) => {
    const { organizationId } = await getCurrentOrganizationContext(ctx);

    // Get all tests for this organization
    const tests = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q: any) =>
        q.eq("organizationId", organizationId)
      )
      .filter((q: any) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const testIds = new Set(tests.map((t) => t._id));
    const testMap = new Map(tests.map((t) => [t._id as string, t.title]));

    // Get all question grades that need review
    // (needsReview flag is true OR no manualScore for manual-grade question types)
    const allGrades = await ctx.db
      .query("questionGrade")
      .filter((q: any) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Filter for organization's tests and count pending reviews
    const pendingByTest = new Map<string, number>();
    let totalPending = 0;

    for (const grade of allGrades) {
      if (!testIds.has(grade.testId)) continue;

      // Check if needs review
      if (grade.needsReview === true) {
        const current = pendingByTest.get(grade.testId) || 0;
        pendingByTest.set(grade.testId, current + 1);
        totalPending++;
      }
    }

    // Also check for text-field questions without manual scores
    // Get questions that are text-field type and need manual grading
    const textQuestions = await ctx.db
      .query("question")
      .filter((q: any) =>
        q.and(
          q.eq(q.field("deletedAt"), undefined),
          q.or(
            q.eq(q.field("type"), "text-field"),
            q.eq(q.field("type"), "file-upload"),
            q.eq(q.field("type"), "audio-response"),
            q.eq(q.field("type"), "video-response")
          )
        )
      )
      .collect();

    const textQuestionIds = new Set(textQuestions.map((q) => q._id));

    // Check if any grades for text questions don't have manualScore set
    for (const grade of allGrades) {
      if (!testIds.has(grade.testId)) continue;
      if (!textQuestionIds.has(grade.questionId)) continue;
      if (grade.needsReview === true) continue; // Already counted

      // If it's a text question and hasn't been manually reviewed
      if (grade.manualScore === undefined && grade.gradedBy === undefined) {
        const current = pendingByTest.get(grade.testId) || 0;
        pendingByTest.set(grade.testId, current + 1);
        totalPending++;
      }
    }

    // Convert to array with test names
    const byTest = Array.from(pendingByTest.entries())
      .map(([testId, count]) => ({
        testId,
        testName: testMap.get(testId) || "Untitled Test",
        count,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      total: totalPending,
      byTest,
    };
  },
});

/**
 * Get count of test completions for today
 */
export const getTodayCompletions = query({
  args: {},
  handler: async (ctx) => {
    const { organizationId } = await getCurrentOrganizationContext(ctx);

    // Get start of today (midnight)
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();

    // Get all tests for this organization
    const tests = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q: any) =>
        q.eq("organizationId", organizationId)
      )
      .filter((q: any) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const testIds = new Set(tests.map((t) => t._id));

    // Get all attempts finished today
    const todayAttempts = await ctx.db
      .query("testAttempt")
      .filter((q: any) =>
        q.and(
          q.gte(q.field("finishedAt"), startOfToday),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .collect();

    // Filter for organization's tests
    const orgAttempts = todayAttempts.filter((a) => testIds.has(a.testId));

    return {
      count: orgAttempts.length,
      since: startOfToday,
    };
  },
});

/**
 * Get items that need attention (pending reviews, tests ending soon)
 */
export const getNeedsAttention = query({
  args: {},
  handler: async (ctx) => {
    const { organizationId } = await getCurrentOrganizationContext(ctx);
    const now = Date.now();
    const next24Hours = now + 24 * 60 * 60 * 1000;

    const items: Array<{
      type: "pending_review" | "ending_soon";
      priority: "high" | "medium";
      testId: string;
      testName: string;
      message: string;
      count?: number;
      timeRemaining?: string;
    }> = [];

    // Get all tests for this organization
    const tests = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q: any) =>
        q.eq("organizationId", organizationId)
      )
      .filter((q: any) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Check for tests ending soon
    for (const test of tests) {
      const status = getTestStatus(test, now);

      // Check if test is ending soon (active and ends within 24 hours)
      if (
        status === "active" &&
        test.scheduledEndAt &&
        test.scheduledEndAt > now &&
        test.scheduledEndAt <= next24Hours
      ) {
        const hoursRemaining = Math.floor(
          (test.scheduledEndAt - now) / (1000 * 60 * 60)
        );
        const minutesRemaining = Math.floor(
          ((test.scheduledEndAt - now) % (1000 * 60 * 60)) / (1000 * 60)
        );

        let timeString = "";
        if (hoursRemaining > 0) {
          timeString = `${hoursRemaining}h ${minutesRemaining}m`;
        } else {
          timeString = `${minutesRemaining}m`;
        }

        items.push({
          type: "ending_soon",
          priority: hoursRemaining < 2 ? "high" : "medium",
          testId: test._id,
          testName: test.title || "Untitled Test",
          message: `Ends in ${timeString}`,
          timeRemaining: timeString,
        });
      }
    }

    // Get pending reviews (simplified - check for needsReview flag)
    const testIds = new Set(tests.map((t) => t._id));
    const testMap = new Map(tests.map((t) => [t._id as string, t.title]));

    const gradesNeedingReview = await ctx.db
      .query("questionGrade")
      .filter((q: any) =>
        q.and(
          q.eq(q.field("needsReview"), true),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .collect();

    // Count by test
    const reviewCountByTest = new Map<string, number>();
    for (const grade of gradesNeedingReview) {
      if (!testIds.has(grade.testId)) continue;
      const testIdStr = grade.testId as string;
      const current = reviewCountByTest.get(testIdStr) || 0;
      reviewCountByTest.set(testIdStr, current + 1);
    }

    // Add pending review items
    for (const [testId, count] of reviewCountByTest.entries()) {
      items.push({
        type: "pending_review",
        priority: "high",
        testId,
        testName: testMap.get(testId) || "Untitled Test",
        message: `${count} pending review${count > 1 ? "s" : ""}`,
        count,
      });
    }

    // Sort by priority (high first) then by type (pending_review first)
    items.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority === "high" ? -1 : 1;
      }
      if (a.type !== b.type) {
        return a.type === "pending_review" ? -1 : 1;
      }
      return 0;
    });

    return items;
  },
});

/**
 * Get recent activity feed (completions, starts, etc.)
 */
export const getRecentActivity = query({
  args: {},
  handler: async (ctx) => {
    const { organizationId } = await getCurrentOrganizationContext(ctx);
    const now = Date.now();
    const last24Hours = now - 24 * 60 * 60 * 1000;

    // Get all tests for this organization
    const tests = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q: any) =>
        q.eq("organizationId", organizationId)
      )
      .filter((q: any) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const testIds = new Set(tests.map((t) => t._id));
    const testMap = new Map(tests.map((t) => [t._id, t.title]));

    const activities: Array<{
      type: "completion" | "start" | "published";
      timestamp: number;
      timeAgo: string;
      participantName?: string;
      participantImage?: string;
      testName: string;
      testId: string;
      score?: number;
      count?: number;
    }> = [];

    // Get recent completions (individual)
    const recentCompletions = await ctx.db
      .query("testAttempt")
      .filter((q: any) =>
        q.and(
          q.gte(q.field("finishedAt"), last24Hours),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .collect();

    // Filter for organization's tests and get participant info
    for (const attempt of recentCompletions) {
      if (!testIds.has(attempt.testId)) continue;
      if (!attempt.finishedAt) continue;

      // Get participant info
      const participant = await ctx.db.get(attempt.participantId);
      const participantName = participant?.name || participant?.email || "Anonymous";

      // Calculate score for this attempt
      const grades = await ctx.db
        .query("questionGrade")
        .withIndex("by_test_attempt", (q: any) =>
          q.eq("testAttemptId", attempt._id)
        )
        .collect();

      let score: number | undefined;
      if (grades.length > 0) {
        const totalScore = grades.reduce((sum, g) => sum + (g.finalScore || 0), 0);
        const maxScore = grades.reduce((sum, g) => sum + (g.maxScore || 0), 0);
        if (maxScore > 0) {
          score = Math.round((totalScore / maxScore) * 100);
        }
      }

      activities.push({
        type: "completion",
        timestamp: attempt.finishedAt,
        timeAgo: formatTimeAgo(attempt.finishedAt, now),
        participantName,
        participantImage: participant?.image,
        testName: testMap.get(attempt.testId) || "Untitled Test",
        testId: attempt.testId,
        score,
      });
    }

    // Sort by timestamp descending (newest first)
    activities.sort((a, b) => b.timestamp - a.timestamp);

    // Return only first 15 activities
    return activities.slice(0, 15);
  },
});

/**
 * Format timestamp to relative time (e.g., "2m ago", "1h ago")
 */
function formatTimeAgo(timestamp: number, now: number): string {
  const diff = now - timestamp;
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

/**
 * Check if user has any tests (for onboarding state)
 */
export const hasAnyTests = query({
  args: {},
  handler: async (ctx) => {
    const { organizationId } = await getCurrentOrganizationContext(ctx);

    const firstTest = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q: any) =>
        q.eq("organizationId", organizationId)
      )
      .filter((q: any) => q.eq(q.field("deletedAt"), undefined))
      .first();

    return { hasTests: !!firstTest };
  },
});
