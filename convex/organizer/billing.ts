import { v } from "convex/values";
import { query, internalMutation, internalQuery } from "../_generated/server";
import { ConvexError } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import {
  getOrganizationPlan,
  getEffectiveLimits,
  getMonthlyUsage,
  getOrCreateMonthlyUsage,
  checkMembersLimit,
  checkActiveTestsLimit,
  checkConcurrentParticipantsLimit,
} from "../common/usage";
import { PLAN_LIMITS, PLAN_PRICING, getCurrentMonth, getNextMonthStart, isUnlimited, type UsageType } from "../common/planLimits";

/**
 * Get billing and usage information for the current organization
 */
export const getBillingInfo = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const user = await ctx.db.get(userId);
    if (!user?.selectedOrganizationId) {
      return null;
    }

    const organizationId = user.selectedOrganizationId;

    // Get plan info
    const planRecord = await getOrganizationPlan(ctx, organizationId);
    const limits = getEffectiveLimits(planRecord);

    // Get current month usage
    const usage = await getMonthlyUsage(ctx, organizationId);

    // Get real-time limits
    const membersCheck = await checkMembersLimit(ctx, organizationId);
    const activeTestsCheck = await checkActiveTestsLimit(ctx, organizationId);
    const concurrentParticipantsCheck = await checkConcurrentParticipantsLimit(ctx, organizationId);

    const currentMonth = getCurrentMonth();
    const nextReset = getNextMonthStart();

    return {
      plan: planRecord.plan,
      currentMonth,
      resetsAt: nextReset.toISOString(),
      usage: {
        // AI features (monthly)
        aiQuestionGeneration: {
          current: usage?.aiQuestionGeneration ?? 0,
          limit: limits.aiQuestionGeneration,
        },
        aiTranslation: {
          current: usage?.aiTranslation ?? 0,
          limit: limits.aiTranslation,
        },
        aiOptions: {
          current: usage?.aiOptions ?? 0,
          limit: limits.aiOptions,
        },
        aiAnalysis: {
          current: usage?.aiAnalysis ?? 0,
          limit: limits.aiAnalysis,
        },
        // Platform limits (monthly)
        results: {
          current: usage?.results ?? 0,
          limit: limits.results,
        },
        // Real-time limits
        members: {
          current: membersCheck.current,
          limit: membersCheck.limit,
        },
        activeTests: {
          current: activeTestsCheck.current,
          limit: activeTestsCheck.limit,
        },
        concurrentParticipants: {
          current: concurrentParticipantsCheck.current,
          limit: concurrentParticipantsCheck.limit,
        },
      },
      limits,
    };
  },
});

/**
 * Get all available plans with their limits
 */
export const getAvailablePlans = query({
  args: {},
  handler: async () => {
    return {
      free: {
        name: "Free",
        description: "For individuals and small teams getting started",
        limits: PLAN_LIMITS.free,
        pricing: PLAN_PRICING.free,
      },
      pro: {
        name: "Pro",
        description: "For growing teams with higher demands",
        limits: PLAN_LIMITS.pro,
        pricing: PLAN_PRICING.pro,
      },
      max: {
        name: "Max",
        description: "For large organizations with unlimited needs",
        limits: PLAN_LIMITS.max,
        pricing: PLAN_PRICING.max,
      },
    };
  },
});

/**
 * Check if a specific action is allowed
 */
export const checkActionAllowed = query({
  args: {
    usageType: v.union(
      v.literal("aiQuestionGeneration"),
      v.literal("aiTranslation"),
      v.literal("aiOptions"),
      v.literal("results"),
      v.literal("aiAnalysis"),
      v.literal("members"),
      v.literal("activeTests"),
      v.literal("concurrentParticipants")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return { allowed: false, reason: "Not authenticated" };
    }

    const user = await ctx.db.get(userId);
    if (!user?.selectedOrganizationId) {
      return { allowed: false, reason: "No organization selected" };
    }

    const organizationId = user.selectedOrganizationId;

    // Handle real-time limits
    if (args.usageType === "members") {
      return await checkMembersLimit(ctx, organizationId);
    }
    if (args.usageType === "activeTests") {
      return await checkActiveTestsLimit(ctx, organizationId);
    }
    if (args.usageType === "concurrentParticipants") {
      return await checkConcurrentParticipantsLimit(ctx, organizationId);
    }

    // Handle monthly limits
    const planRecord = await getOrganizationPlan(ctx, organizationId);
    const limits = getEffectiveLimits(planRecord);
    const limit = limits[args.usageType as keyof typeof limits];

    const usage = await getMonthlyUsage(ctx, organizationId);
    const current = usage?.[args.usageType as keyof typeof usage] ?? 0;

    return {
      allowed: isUnlimited(limit) || (current as number) < limit,
      current: current as number,
      limit,
      plan: planRecord.plan,
    };
  },
});

/**
 * Internal mutation to initialize plan for a new organization
 * Called when creating a new organization
 */
export const initializeOrganizationPlan = internalMutation({
  args: {
    organizationId: v.id("organization"),
    plan: v.optional(v.union(v.literal("free"), v.literal("pro"), v.literal("max"))),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("organizationPlan")
      .withIndex("by_organization", (q) => q.eq("organizationId", args.organizationId))
      .unique();

    if (existing) {
      return existing._id;
    }

    const now = Date.now();
    return await ctx.db.insert("organizationPlan", {
      organizationId: args.organizationId,
      plan: args.plan ?? "free",
      createdAt: now,
      updatedAt: now,
    });
  },
});

/**
 * Internal mutation to update organization plan (for admin/billing systems)
 */
export const updateOrganizationPlan = internalMutation({
  args: {
    organizationId: v.id("organization"),
    plan: v.union(v.literal("free"), v.literal("pro"), v.literal("max")),
    customLimits: v.optional(
      v.object({
        // AI features (monthly)
        aiQuestionGeneration: v.optional(v.number()),
        aiTranslation: v.optional(v.number()),
        aiOptions: v.optional(v.number()),
        aiAnalysis: v.optional(v.number()),
        // Platform limits (monthly)
        results: v.optional(v.number()),
        // Real-time limits
        members: v.optional(v.number()),
        activeTests: v.optional(v.number()),
        concurrentParticipants: v.optional(v.number()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("organizationPlan")
      .withIndex("by_organization", (q) => q.eq("organizationId", args.organizationId))
      .unique();

    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        plan: args.plan,
        customLimits: args.customLimits,
        updatedAt: now,
      });
      return existing._id;
    }

    return await ctx.db.insert("organizationPlan", {
      organizationId: args.organizationId,
      plan: args.plan,
      customLimits: args.customLimits,
      createdAt: now,
      updatedAt: now,
    });
  },
});

/**
 * Get usage history for the organization
 */
export const getUsageHistory = query({
  args: {
    months: v.optional(v.number()), // How many months of history to fetch
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const user = await ctx.db.get(userId);
    if (!user?.selectedOrganizationId) {
      return null;
    }

    const monthsToFetch = args.months ?? 6;
    const organizationId = user.selectedOrganizationId;

    const usageRecords = await ctx.db
      .query("organizationUsage")
      .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
      .order("desc")
      .take(monthsToFetch);

    return usageRecords.map((record) => ({
      month: record.month,
      aiQuestionGeneration: record.aiQuestionGeneration,
      aiTranslation: record.aiTranslation,
      aiOptions: record.aiOptions,
      results: record.results,
      aiAnalysis: record.aiAnalysis,
    }));
  },
});

// ============================================================================
// Internal functions for AI actions to check and increment usage
// ============================================================================

const usageTypeValidator = v.union(
  v.literal("aiQuestionGeneration"),
  v.literal("aiTranslation"),
  v.literal("aiOptions"),
  v.literal("results"),
  v.literal("aiAnalysis")
);

/**
 * Internal query to check if usage is allowed (for actions)
 */
export const checkUsageAllowed = internalQuery({
  args: {
    organizationId: v.id("organization"),
    usageType: usageTypeValidator,
  },
  handler: async (ctx, args) => {
    const planRecord = await getOrganizationPlan(ctx, args.organizationId);
    const limits = getEffectiveLimits(planRecord);
    const limit = limits[args.usageType as UsageType];

    const usage = await getMonthlyUsage(ctx, args.organizationId);
    const rawCurrent = usage?.[args.usageType as keyof typeof usage];
    const current = typeof rawCurrent === "number" ? rawCurrent : 0;

    return {
      allowed: isUnlimited(limit) || current < limit,
      current,
      limit,
      plan: planRecord.plan,
    };
  },
});

/**
 * Internal mutation to increment usage (for actions)
 */
export const incrementUsageInternal = internalMutation({
  args: {
    organizationId: v.id("organization"),
    usageType: usageTypeValidator,
    amount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const usage = await getOrCreateMonthlyUsage(ctx, args.organizationId);
    const usageType = args.usageType as keyof typeof usage;
    const currentValue = usage[usageType];

    if (typeof currentValue !== "number") {
      throw new ConvexError({ message: `Invalid usage type: ${args.usageType}` });
    }

    await ctx.db.patch(usage._id, {
      [args.usageType]: currentValue + (args.amount ?? 1),
      updatedAt: Date.now(),
    });
  },
});

/**
 * Internal query to check members limit (for invitation checks)
 */
export const checkMembersLimitAllowed = internalQuery({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    return await checkMembersLimit(ctx, args.organizationId);
  },
});

/**
 * Internal query to check active tests limit (for publishing checks)
 */
export const checkActiveTestsLimitAllowed = internalQuery({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    return await checkActiveTestsLimit(ctx, args.organizationId);
  },
});

/**
 * Internal query to check concurrent participants limit (for test access)
 */
export const checkConcurrentParticipantsLimitAllowed = internalQuery({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    return await checkConcurrentParticipantsLimit(ctx, args.organizationId);
  },
});
