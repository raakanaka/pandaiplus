import { query } from "../_generated/server";
import { polar } from "../polar";

// ============================================================================
// BILLING ANALYTICS - Using organizationPlan data + Polar products
// ============================================================================

// Pricing configuration (in cents)
const PRICING = {
  pro: {
    monthly: 3900, // $39/month
    yearly: 39000, // $390/year = $32.50/month
  },
  max: {
    monthly: 12900, // $129/month
    yearly: 129000, // $1,290/year = $107.50/month
  },
};

/**
 * Get billing overview stats - MRR, ARR, subscription counts
 */
export const getBillingStats = query({
  handler: async (ctx) => {
    // Get all organization plans
    const allPlans = await ctx.db.query("organizationPlan").collect();

    // Count by plan type
    const planCounts = {
      free: 0,
      pro: 0,
      max: 0,
    };

    for (const plan of allPlans) {
      const planType = plan.plan as "free" | "pro" | "max";
      if (planType in planCounts) {
        planCounts[planType]++;
      }
    }

    // Get all organizations to count free ones (those without a plan record)
    const allOrgs = await ctx.db
      .query("organization")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Organizations without a plan record are on free tier
    const orgsWithPlan = new Set(allPlans.map((p) => p.organizationId));
    const freeOrgsCount = allOrgs.filter((o) => !orgsWithPlan.has(o._id)).length;
    planCounts.free += freeOrgsCount;

    // Calculate MRR
    // Assume 50% monthly, 50% yearly for simplicity (or adjust based on your data)
    const proMRR =
      planCounts.pro * 0.5 * (PRICING.pro.monthly / 100) +
      planCounts.pro * 0.5 * (PRICING.pro.yearly / 12 / 100);
    const maxMRR =
      planCounts.max * 0.5 * (PRICING.max.monthly / 100) +
      planCounts.max * 0.5 * (PRICING.max.yearly / 12 / 100);

    const totalMRR = proMRR + maxMRR;
    const totalARR = totalMRR * 12;

    // Calculate growth (compare to last month)
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
    const lastMonthEnd = thisMonthStart - 1;

    // Count new paid orgs this month vs last month
    const paidPlansThisMonth = allPlans.filter(
      (p) => p.plan !== "free" && (p.createdAt ?? p._creationTime) >= thisMonthStart
    ).length;
    const paidPlansLastMonth = allPlans.filter(
      (p) =>
        p.plan !== "free" &&
        (p.createdAt ?? p._creationTime) >= lastMonthStart &&
        (p.createdAt ?? p._creationTime) <= lastMonthEnd
    ).length;

    const subscriptionGrowth =
      paidPlansLastMonth > 0
        ? Math.round(((paidPlansThisMonth - paidPlansLastMonth) / paidPlansLastMonth) * 100)
        : paidPlansThisMonth > 0
          ? 100
          : 0;

    const totalPaidSubscriptions = planCounts.pro + planCounts.max;

    return {
      mrr: {
        value: Math.round(totalMRR * 100) / 100,
        formatted: `$${totalMRR.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
      },
      arr: {
        value: Math.round(totalARR * 100) / 100,
        formatted: `$${totalARR.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
      },
      customers: allOrgs.length,
      activeSubscriptions: totalPaidSubscriptions,
      subscriptionGrowth,
      planCounts,
    };
  },
});

/**
 * Get revenue breakdown by plan type
 */
export const getRevenueByPlan = query({
  handler: async (ctx) => {
    // Get all organization plans
    const allPlans = await ctx.db.query("organizationPlan").collect();

    // Group by plan and billing period (we'll estimate since we don't have billing period stored)
    const planDetails: Array<{
      plan: string;
      count: number;
      mrr: number;
      color: string;
    }> = [];

    // Count pro plans
    const proCount = allPlans.filter((p) => p.plan === "pro").length;
    if (proCount > 0) {
      // Estimate 60% monthly, 40% yearly
      const monthlyCount = Math.round(proCount * 0.6);
      const yearlyCount = proCount - monthlyCount;

      if (monthlyCount > 0) {
        planDetails.push({
          plan: "Pro Monthly",
          count: monthlyCount,
          mrr: monthlyCount * (PRICING.pro.monthly / 100),
          color: "bg-primary",
        });
      }
      if (yearlyCount > 0) {
        planDetails.push({
          plan: "Pro Yearly",
          count: yearlyCount,
          mrr: yearlyCount * (PRICING.pro.yearly / 12 / 100),
          color: "bg-primary/70",
        });
      }
    }

    // Count max plans
    const maxCount = allPlans.filter((p) => p.plan === "max").length;
    if (maxCount > 0) {
      const monthlyCount = Math.round(maxCount * 0.6);
      const yearlyCount = maxCount - monthlyCount;

      if (monthlyCount > 0) {
        planDetails.push({
          plan: "Max Monthly",
          count: monthlyCount,
          mrr: monthlyCount * (PRICING.max.monthly / 100),
          color: "bg-amber-500",
        });
      }
      if (yearlyCount > 0) {
        planDetails.push({
          plan: "Max Yearly",
          count: yearlyCount,
          mrr: yearlyCount * (PRICING.max.yearly / 12 / 100),
          color: "bg-amber-500/70",
        });
      }
    }

    // Sort by MRR descending
    planDetails.sort((a, b) => b.mrr - a.mrr);

    return planDetails;
  },
});

/**
 * Get Polar products configuration
 */
export const getProducts = query({
  handler: async (ctx) => {
    try {
      const products = await polar.listProducts(ctx);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return products.map((p: any) => ({
        id: p.id as string,
        name: p.name as string,
        description: p.description as string | undefined,
        interval: p.recurringInterval as string | undefined,
        price: p.priceAmount as number | undefined,
        currency: p.priceCurrency as string | undefined,
      }));
    } catch {
      // Return empty if Polar isn't configured
      return [];
    }
  },
});

/**
 * Get recent subscription changes (plan upgrades/downgrades)
 */
export const getRecentPlanChanges = query({
  handler: async (ctx) => {
    // Get recent organization plan records with updates
    const recentPlans = await ctx.db
      .query("organizationPlan")
      .order("desc")
      .take(20);

    // Enrich with organization details
    const enrichedPlans = await Promise.all(
      recentPlans.map(async (plan) => {
        const org = await ctx.db.get(plan.organizationId);
        if (!org || org.deletedAt) return null;

        // Get owner email
        const organizers = await ctx.db
          .query("organizer")
          .withIndex("by_organization_id", (q) => q.eq("organizationId", org._id))
          .filter((q) => q.eq(q.field("level"), "owner"))
          .first();

        let ownerEmail = "";
        if (organizers) {
          const owner = await ctx.db.get(organizers.userId);
          ownerEmail = owner?.email || "";
        }

        return {
          id: plan._id,
          organizationName: org.name,
          ownerEmail,
          plan: plan.plan,
          createdAt: plan.createdAt ?? plan._creationTime,
          updatedAt: plan.updatedAt,
        };
      })
    );

    // Filter out nulls and format
    return enrichedPlans
      .filter((p): p is NonNullable<typeof p> => p !== null)
      .map((p) => ({
        ...p,
        type: p.updatedAt && p.updatedAt !== p.createdAt ? "change" : "subscription",
        timestamp: p.updatedAt || p.createdAt,
      }));
  },
});

/**
 * Get subscription metrics over time (for charts)
 */
export const getSubscriptionTrends = query({
  handler: async (ctx) => {
    const allPlans = await ctx.db.query("organizationPlan").collect();

    // Group by month
    const monthlyData = new Map<string, { pro: number; max: number; total: number }>();

    // Get last 6 months
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = date.toISOString().slice(0, 7); // YYYY-MM
      monthlyData.set(key, { pro: 0, max: 0, total: 0 });
    }

    // Count cumulative subscriptions by month
    for (const plan of allPlans) {
      if (plan.plan === "free") continue;

      const createdAt = new Date(plan.createdAt ?? plan._creationTime);
      const monthKey = createdAt.toISOString().slice(0, 7);

      // Add to all months after creation
      for (const [key, data] of monthlyData) {
        if (key >= monthKey) {
          if (plan.plan === "pro") data.pro++;
          if (plan.plan === "max") data.max++;
          data.total++;
        }
      }
    }

    // Convert to array
    return Array.from(monthlyData.entries()).map(([month, data]) => ({
      month,
      label: new Date(month + "-01").toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      }),
      ...data,
    }));
  },
});
