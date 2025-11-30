import { v } from "convex/values";
import { query } from "../_generated/server";

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Calculate percentage change between current and previous values
 */
function calculateChange(current: number, previous: number): string {
  if (previous === 0) {
    return current > 0 ? "+100%" : "0%";
  }
  const change = ((current - previous) / previous) * 100;
  const rounded = Math.round(change);
  return rounded >= 0 ? `+${rounded}%` : `${rounded}%`;
}

/**
 * Get the start of a month (in ms timestamp)
 */
function getMonthStart(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), 1).getTime();
}

/**
 * Format relative time
 */
function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} ${minutes === 1 ? "minute" : "mins"} ago`;
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  if (days === 1) return "1 day ago";
  if (days < 7) return `${days} days ago`;

  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ============================================================================
// QUERIES
// ============================================================================

/**
 * Get overall platform statistics for the admin dashboard
 */
export const getDashboardStats = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const thisMonthStart = getMonthStart(new Date());
    const lastMonthStart = getMonthStart(new Date(new Date().setMonth(new Date().getMonth() - 1)));

    // ===== ORGANIZATIONS =====
    const allOrgs = await ctx.db
      .query("organization")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const thisMonthOrgs = allOrgs.filter((o) => o._creationTime >= thisMonthStart);
    const lastMonthOrgs = allOrgs.filter(
      (o) => o._creationTime >= lastMonthStart && o._creationTime < thisMonthStart
    );

    // ===== USERS =====
    const allUsers = await ctx.db
      .query("users")
      .filter((q) => q.neq(q.field("isAnonymous"), true))
      .collect();

    const thisMonthUsers = allUsers.filter((u) => u._creationTime >= thisMonthStart);
    const lastMonthUsers = allUsers.filter(
      (u) => u._creationTime >= lastMonthStart && u._creationTime < thisMonthStart
    );

    // ===== TESTS =====
    const allTests = await ctx.db
      .query("test")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Active tests (published, not finished)
    const activeTests = allTests.filter((t) => {
      if (!t.isPublished) return false;
      if (t.finishedAt) return false;
      if (t.scheduledEndAt && t.scheduledEndAt < now) return false;
      return true;
    });

    const thisMonthActiveTests = activeTests.filter((t) => t._creationTime >= thisMonthStart);
    const lastMonthActiveTests = activeTests.filter(
      (t) => t._creationTime >= lastMonthStart && t._creationTime < thisMonthStart
    );

    // ===== TEST ATTEMPTS =====
    const allAttempts = await ctx.db
      .query("testAttempt")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const thisMonthAttempts = allAttempts.filter((a) => a.startedAt >= thisMonthStart);
    const lastMonthAttempts = allAttempts.filter(
      (a) => a.startedAt >= lastMonthStart && a.startedAt < thisMonthStart
    );

    // ===== AI GENERATIONS =====
    // Get current month string (YYYY-MM)
    const currentMonthStr = new Date().toISOString().slice(0, 7);
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const lastMonthStr = lastMonth.toISOString().slice(0, 7);

    const allUsage = await ctx.db.query("organizationUsage").collect();

    const thisMonthAI = allUsage
      .filter((u) => u.month === currentMonthStr)
      .reduce((sum, u) => sum + u.aiQuestionGeneration + u.aiTranslation + u.aiOptions + u.aiAnalysis, 0);

    const lastMonthAI = allUsage
      .filter((u) => u.month === lastMonthStr)
      .reduce((sum, u) => sum + u.aiQuestionGeneration + u.aiTranslation + u.aiOptions + u.aiAnalysis, 0);

    // ===== MRR CALCULATION =====
    // Get all organization plans
    const allPlans = await ctx.db.query("organizationPlan").collect();

    // Pricing (approximate based on typical SaaS pricing)
    const planPricing: Record<string, number> = {
      free: 0,
      pro: 39, // $39/month
      max: 129, // $129/month
    };

    const currentMRR = allPlans.reduce((sum, p) => sum + (planPricing[p.plan] || 0), 0);

    // Calculate last month MRR (plans created before this month)
    const lastMonthPlans = allPlans.filter((p) => p.createdAt < thisMonthStart);
    const lastMonthMRR = lastMonthPlans.reduce((sum, p) => sum + (planPricing[p.plan] || 0), 0);

    return {
      organizations: {
        value: allOrgs.length,
        change: calculateChange(thisMonthOrgs.length, lastMonthOrgs.length),
        trend: thisMonthOrgs.length >= lastMonthOrgs.length ? "up" : "down",
      },
      users: {
        value: allUsers.length,
        change: calculateChange(thisMonthUsers.length, lastMonthUsers.length),
        trend: thisMonthUsers.length >= lastMonthUsers.length ? "up" : "down",
      },
      activeTests: {
        value: activeTests.length,
        change: calculateChange(thisMonthActiveTests.length, lastMonthActiveTests.length),
        trend: thisMonthActiveTests.length >= lastMonthActiveTests.length ? "up" : "down",
      },
      testAttempts: {
        value: allAttempts.length,
        change: calculateChange(thisMonthAttempts.length, lastMonthAttempts.length),
        trend: thisMonthAttempts.length >= lastMonthAttempts.length ? "up" : "down",
      },
      aiGenerations: {
        value: thisMonthAI,
        change: calculateChange(thisMonthAI, lastMonthAI),
        trend: thisMonthAI >= lastMonthAI ? "up" : "down",
      },
      mrr: {
        value: currentMRR,
        change: calculateChange(currentMRR, lastMonthMRR),
        trend: currentMRR >= lastMonthMRR ? "up" : "down",
      },
    };
  },
});

/**
 * Get plan distribution across all organizations
 */
export const getPlanDistribution = query({
  args: {},
  handler: async (ctx) => {
    // Get all organizations (not deleted)
    const allOrgs = await ctx.db
      .query("organization")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Get all organization plans
    const allPlans = await ctx.db.query("organizationPlan").collect();

    // Create a map of orgId -> plan
    const orgPlanMap = new Map<string, string>();
    for (const plan of allPlans) {
      orgPlanMap.set(plan.organizationId, plan.plan);
    }

    // Count organizations per plan
    const planCounts: Record<string, number> = {
      free: 0,
      pro: 0,
      max: 0,
      enterprise: 0, // For future use
    };

    for (const org of allOrgs) {
      const plan = orgPlanMap.get(org._id) || "free";
      planCounts[plan] = (planCounts[plan] || 0) + 1;
    }

    const total = allOrgs.length || 1; // Prevent division by zero

    return [
      {
        plan: "Free",
        count: planCounts.free,
        percentage: Math.round((planCounts.free / total) * 1000) / 10,
        color: "bg-muted-foreground",
      },
      {
        plan: "Pro",
        count: planCounts.pro,
        percentage: Math.round((planCounts.pro / total) * 1000) / 10,
        color: "bg-primary",
      },
      {
        plan: "Max",
        count: planCounts.max,
        percentage: Math.round((planCounts.max / total) * 1000) / 10,
        color: "bg-amber-500",
      },
      {
        plan: "Enterprise",
        count: planCounts.enterprise,
        percentage: Math.round((planCounts.enterprise / total) * 1000) / 10,
        color: "bg-purple-500",
      },
    ];
  },
});

/**
 * Get recent organizations with member and test counts
 */
export const getRecentOrganizations = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 5;

    // Get recent organizations (not deleted), sorted by creation time descending
    const orgs = await ctx.db
      .query("organization")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .order("desc")
      .take(limit);

    // Get all organization plans
    const allPlans = await ctx.db.query("organizationPlan").collect();
    const planMap = new Map<string, string>();
    for (const plan of allPlans) {
      planMap.set(plan.organizationId, plan.plan);
    }

    // Enrich with member counts and test counts
    const enrichedOrgs = await Promise.all(
      orgs.map(async (org) => {
        // Get member count (organizers)
        const organizers = await ctx.db
          .query("organizer")
          .withIndex("by_organization_id", (q) => q.eq("organizationId", org._id))
          .filter((q) => q.eq(q.field("deletedAt"), undefined))
          .collect();

        // Get owner info
        const owner = organizers.find((o) => o.level === "owner");
        let ownerEmail = "";
        if (owner) {
          const ownerUser = await ctx.db.get(owner.userId);
          ownerEmail = ownerUser?.email || "";
        }

        // Get test count
        const tests = await ctx.db
          .query("test")
          .withIndex("by_organization_id", (q) => q.eq("organizationId", org._id))
          .filter((q) => q.eq(q.field("deletedAt"), undefined))
          .collect();

        const plan = planMap.get(org._id) || "free";

        return {
          id: org._id,
          name: org.name,
          owner: ownerEmail,
          plan: plan.charAt(0).toUpperCase() + plan.slice(1), // Capitalize
          members: organizers.length,
          tests: tests.length,
          created: formatRelativeTime(org._creationTime),
        };
      })
    );

    return enrichedOrgs;
  },
});

/**
 * Get recent users with organization counts
 */
export const getRecentUsers = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 5;

    // Get recent users (not anonymous), sorted by creation time descending
    const users = await ctx.db
      .query("users")
      .filter((q) => q.neq(q.field("isAnonymous"), true))
      .order("desc")
      .take(limit);

    // Enrich with organization counts
    const enrichedUsers = await Promise.all(
      users.map(async (user) => {
        // Get organization count (where user is an organizer)
        const organizers = await ctx.db
          .query("organizer")
          .withIndex("by_user_id", (q) => q.eq("userId", user._id))
          .filter((q) => q.eq(q.field("deletedAt"), undefined))
          .collect();

        return {
          id: user._id,
          name: user.name || "Unnamed",
          email: user.email || "",
          image: user.image,
          orgs: organizers.length,
          created: formatRelativeTime(user._creationTime),
        };
      })
    );

    return enrichedUsers;
  },
});
