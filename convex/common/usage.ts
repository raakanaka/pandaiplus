import { type QueryCtx, type MutationCtx } from "../_generated/server";
import { type Id, type Doc } from "../_generated/dataModel";
import { ConvexError } from "convex/values";
import {
  PLAN_LIMITS,
  getCurrentMonth,
  isUnlimited,
  type PlanType,
} from "./planLimits";

export type UsageCheckResult = {
  allowed: boolean;
  current: number;
  limit: number;
  plan: PlanType;
};

/**
 * Get the organization's plan, defaulting to "free" if not set
 */
export async function getOrganizationPlan(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organization">
): Promise<Doc<"organizationPlan"> | { plan: PlanType; customLimits: undefined }> {
  const planRecord = await ctx.db
    .query("organizationPlan")
    .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
    .unique();

  if (!planRecord) {
    return { plan: "free", customLimits: undefined };
  }

  return planRecord;
}

type PlanLimitsType = {
  // AI features (monthly)
  aiQuestionGeneration: number;
  aiTranslation: number;
  aiOptions: number;
  aiAnalysis: number;
  // Platform limits (monthly)
  results: number;
  // Real-time limits
  members: number;
  activeTests: number;
  concurrentParticipants: number;
  // File upload limits
  fileUploadMaxSize: number;
};

/**
 * Get effective limits for an organization (considering custom overrides)
 */
export function getEffectiveLimits(
  planRecord: { plan: PlanType; customLimits?: Doc<"organizationPlan">["customLimits"] }
): PlanLimitsType {
  const baseLimits = PLAN_LIMITS[planRecord.plan];

  if (!planRecord.customLimits) {
    return { ...baseLimits };
  }

  return {
    // AI features (monthly)
    aiQuestionGeneration:
      planRecord.customLimits.aiQuestionGeneration ?? baseLimits.aiQuestionGeneration,
    aiTranslation: planRecord.customLimits.aiTranslation ?? baseLimits.aiTranslation,
    aiOptions: planRecord.customLimits.aiOptions ?? baseLimits.aiOptions,
    aiAnalysis: planRecord.customLimits.aiAnalysis ?? baseLimits.aiAnalysis,
    // Platform limits (monthly)
    results: planRecord.customLimits.results ?? baseLimits.results,
    // Real-time limits
    members: planRecord.customLimits.members ?? baseLimits.members,
    activeTests: planRecord.customLimits.activeTests ?? baseLimits.activeTests,
    concurrentParticipants:
      planRecord.customLimits.concurrentParticipants ?? baseLimits.concurrentParticipants,
    // File upload limits (no custom override, always from plan)
    fileUploadMaxSize: baseLimits.fileUploadMaxSize,
  };
}

/**
 * Get or create usage record for the current month
 */
export async function getOrCreateMonthlyUsage(
  ctx: MutationCtx,
  organizationId: Id<"organization">
): Promise<Doc<"organizationUsage">> {
  const month = getCurrentMonth();

  const existing = await ctx.db
    .query("organizationUsage")
    .withIndex("by_organization_month", (q) =>
      q.eq("organizationId", organizationId).eq("month", month)
    )
    .unique();

  if (existing) {
    return existing;
  }

  // Create new usage record for this month
  const now = Date.now();
  const usageId = await ctx.db.insert("organizationUsage", {
    organizationId,
    month,
    aiQuestionGeneration: 0,
    aiTranslation: 0,
    aiOptions: 0,
    results: 0,
    aiAnalysis: 0,
    createdAt: now,
    updatedAt: now,
  });

  const usage = await ctx.db.get(usageId);
  if (!usage) {
    throw new ConvexError({ message: "Failed to create usage record" });
  }

  return usage;
}

/**
 * Get usage record for the current month (read-only, for queries)
 */
export async function getMonthlyUsage(
  ctx: QueryCtx,
  organizationId: Id<"organization">
): Promise<Doc<"organizationUsage"> | null> {
  const month = getCurrentMonth();

  return await ctx.db
    .query("organizationUsage")
    .withIndex("by_organization_month", (q) =>
      q.eq("organizationId", organizationId).eq("month", month)
    )
    .unique();
}

// Monthly usage types (tracked in organizationUsage table)
type MonthlyUsageType = "aiQuestionGeneration" | "aiTranslation" | "aiOptions" | "results" | "aiAnalysis";

/**
 * Check if an action is allowed based on current usage and limits
 * Use this in mutations before performing the action
 * NOTE: Only for monthly usage types. For real-time limits, use dedicated functions.
 */
export async function checkUsageLimit(
  ctx: MutationCtx,
  organizationId: Id<"organization">,
  usageType: MonthlyUsageType
): Promise<UsageCheckResult> {
  const planRecord = await getOrganizationPlan(ctx, organizationId);
  const limits = getEffectiveLimits(planRecord);
  const limit = limits[usageType];

  // For monthly limits, get or create usage record
  const usage = await getOrCreateMonthlyUsage(ctx, organizationId);
  const current = usage[usageType];

  return {
    allowed: isUnlimited(limit) || current < limit,
    current,
    limit,
    plan: planRecord.plan,
  };
}

/**
 * Check usage limit (read-only version for queries)
 * NOTE: Only for monthly usage types. For real-time limits, use dedicated functions.
 */
export async function checkUsageLimitReadOnly(
  ctx: QueryCtx,
  organizationId: Id<"organization">,
  usageType: MonthlyUsageType
): Promise<UsageCheckResult> {
  const planRecord = await getOrganizationPlan(ctx, organizationId);
  const limits = getEffectiveLimits(planRecord);
  const limit = limits[usageType];

  // For monthly limits
  const usage = await getMonthlyUsage(ctx, organizationId);
  const current = usage?.[usageType] ?? 0;

  return {
    allowed: isUnlimited(limit) || current < limit,
    current,
    limit,
    plan: planRecord.plan,
  };
}

/**
 * Increment usage counter after a successful action
 */
export async function incrementUsage(
  ctx: MutationCtx,
  organizationId: Id<"organization">,
  usageType: MonthlyUsageType,
  amount: number = 1
): Promise<void> {
  const usage = await getOrCreateMonthlyUsage(ctx, organizationId);

  await ctx.db.patch(usage._id, {
    [usageType]: usage[usageType] + amount,
    updatedAt: Date.now(),
  });
}

/**
 * Require usage to be within limits, throws ConvexError if exceeded
 * NOTE: Only for monthly usage types. For real-time limits, use dedicated functions.
 */
export async function requireUsageLimit(
  ctx: MutationCtx,
  organizationId: Id<"organization">,
  usageType: MonthlyUsageType
): Promise<void> {
  const check = await checkUsageLimit(ctx, organizationId, usageType);

  if (!check.allowed) {
    const limitNames: Record<MonthlyUsageType, string> = {
      aiQuestionGeneration: "AI question generation",
      aiTranslation: "AI translation",
      aiOptions: "AI options generation",
      results: "test results",
      aiAnalysis: "AI analysis",
    };

    throw new ConvexError({
      message: `Monthly ${limitNames[usageType]} limit reached (${check.current}/${check.limit}). Upgrade your plan for more.`,
      code: "USAGE_LIMIT_EXCEEDED",
      display: "dialog",
      title: "Usage Limit Reached",
      action: "Upgrade Plan",
      redirect: "/app/settings?tab=billing",
      usageType,
      current: check.current,
      limit: check.limit,
      plan: check.plan,
    });
  }
}

// ============================================================================
// Real-time limit checks (not tracked in monthly usage, calculated in real-time)
// ============================================================================

/**
 * Check if organization can add more team members
 */
export async function checkMembersLimit(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organization">
): Promise<UsageCheckResult> {
  const planRecord = await getOrganizationPlan(ctx, organizationId);
  const limits = getEffectiveLimits(planRecord);
  const limit = limits.members;

  const members = await ctx.db
    .query("organizer")
    .withIndex("by_organization_id", (q) => q.eq("organizationId", organizationId))
    .filter((q) => q.eq(q.field("deletedAt"), undefined))
    .collect();

  const current = members.length;

  return {
    allowed: isUnlimited(limit) || current < limit,
    current,
    limit,
    plan: planRecord.plan,
  };
}

/**
 * Check if organization can have more simultaneously active tests
 */
export async function checkActiveTestsLimit(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organization">
): Promise<UsageCheckResult> {
  const planRecord = await getOrganizationPlan(ctx, organizationId);
  const limits = getEffectiveLimits(planRecord);
  const limit = limits.activeTests;

  const now = Date.now();

  // Get all published, non-finished tests
  const tests = await ctx.db
    .query("test")
    .withIndex("by_organization_id", (q) => q.eq("organizationId", organizationId))
    .filter((q) =>
      q.and(
        q.eq(q.field("deletedAt"), undefined),
        q.eq(q.field("isPublished"), true),
        q.eq(q.field("finishedAt"), undefined)
      )
    )
    .collect();

  // Filter to only tests that are currently live
  // Live = (no startTime OR startTime has passed) AND (no endTime OR endTime hasn't passed)
  const liveTests = tests.filter((t) => {
    const startPassed = !t.scheduledStartAt || t.scheduledStartAt <= now;
    const notEnded = !t.scheduledEndAt || t.scheduledEndAt > now;
    return startPassed && notEnded;
  });

  const current = liveTests.length;

  return {
    allowed: isUnlimited(limit) || current < limit,
    current,
    limit,
    plan: planRecord.plan,
  };
}

/**
 * Check if organization can have more concurrent participants (across all tests)
 */
export async function checkConcurrentParticipantsLimit(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organization">
): Promise<UsageCheckResult> {
  const planRecord = await getOrganizationPlan(ctx, organizationId);
  const limits = getEffectiveLimits(planRecord);
  const limit = limits.concurrentParticipants;

  const now = Date.now();

  // Get all currently live tests for this organization
  const tests = await ctx.db
    .query("test")
    .withIndex("by_organization_id", (q) => q.eq("organizationId", organizationId))
    .filter((q) =>
      q.and(
        q.eq(q.field("deletedAt"), undefined),
        q.eq(q.field("isPublished"), true),
        q.eq(q.field("finishedAt"), undefined)
      )
    )
    .collect();

  const liveTestIds = tests
    .filter((t) => {
      const startPassed = !t.scheduledStartAt || t.scheduledStartAt <= now;
      const notEnded = !t.scheduledEndAt || t.scheduledEndAt > now;
      return startPassed && notEnded;
    })
    .map((t) => t._id);

  if (liveTestIds.length === 0) {
    return {
      allowed: true,
      current: 0,
      limit,
      plan: planRecord.plan,
    };
  }

  // Get all active test attempts (not finished) across live tests
  // Note: This query gets all unfinished attempts, then filters by test
  const activeAttempts = await ctx.db
    .query("testAttempt")
    .filter((q) =>
      q.and(
        q.lte(q.field("deletedAt"), 0),
        q.eq(q.field("finishedAt"), undefined)
      )
    )
    .collect();

  // Filter to only attempts for this org's live tests
  const orgActiveAttempts = activeAttempts.filter((a) =>
    liveTestIds.some((id) => id === a.testId)
  );

  // Count unique participants
  const uniqueParticipants = new Set(orgActiveAttempts.map((a) => a.participantId));
  const current = uniqueParticipants.size;

  return {
    allowed: isUnlimited(limit) || current < limit,
    current,
    limit,
    plan: planRecord.plan,
  };
}
