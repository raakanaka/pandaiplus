import { v } from "convex/values";
import { query, mutation } from "../_generated/server";
import { ConvexError } from "convex/values";

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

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
  if (minutes < 60) return `${minutes} mins ago`;
  if (hours < 24) return `${hours} hours ago`;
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
 * List all organizations with filtering and pagination
 */
export const listOrganizations = query({
  args: {
    search: v.optional(v.string()),
    plan: v.optional(v.union(
      v.literal("all"),
      v.literal("free"),
      v.literal("pro"),
      v.literal("max"),
      v.literal("enterprise")
    )),
    limit: v.optional(v.number()),
    cursor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 20;

    // Get all organizations (not deleted)
    let orgs = await ctx.db
      .query("organization")
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .order("desc")
      .collect();

    // Get all organization plans
    const allPlans = await ctx.db.query("organizationPlan").collect();
    const planMap = new Map<string, string>();
    for (const plan of allPlans) {
      planMap.set(plan.organizationId, plan.plan);
    }

    // Filter by plan if specified
    if (args.plan && args.plan !== "all") {
      orgs = orgs.filter((org) => {
        const plan = planMap.get(org._id) || "free";
        return plan === args.plan;
      });
    }

    // Filter by search if specified
    if (args.search && args.search.trim() !== "") {
      const searchLower = args.search.toLowerCase();
      orgs = orgs.filter((org) =>
        org.name.toLowerCase().includes(searchLower)
      );
    }

    // Simple pagination using cursor (org ID)
    let startIndex = 0;
    if (args.cursor) {
      const cursorIndex = orgs.findIndex((o) => o._id === args.cursor);
      if (cursorIndex !== -1) {
        startIndex = cursorIndex + 1;
      }
    }

    const paginatedOrgs = orgs.slice(startIndex, startIndex + limit);
    const hasMore = startIndex + limit < orgs.length;
    const nextCursor = hasMore ? paginatedOrgs[paginatedOrgs.length - 1]?._id : undefined;

    // Enrich with additional data
    const enrichedOrgs = await Promise.all(
      paginatedOrgs.map(async (org) => {
        // Get member count
        const organizers = await ctx.db
          .query("organizer")
          .withIndex("by_organization_id", (q) => q.eq("organizationId", org._id))
          .filter((q) => q.eq(q.field("deletedAt"), undefined))
          .collect();

        // Get owner info
        const owner = organizers.find((o) => o.level === "owner");
        let ownerEmail = "";
        let ownerName = "";
        if (owner) {
          const ownerUser = await ctx.db.get(owner.userId);
          ownerEmail = ownerUser?.email || "";
          ownerName = ownerUser?.name || "";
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
          image: org.image,
          type: org.type,
          owner: ownerEmail,
          ownerName: ownerName,
          plan: plan.charAt(0).toUpperCase() + plan.slice(1),
          planRaw: plan,
          members: organizers.length,
          tests: tests.length,
          createdAt: org._creationTime,
          created: formatRelativeTime(org._creationTime),
        };
      })
    );

    return {
      organizations: enrichedOrgs,
      hasMore,
      nextCursor,
      total: orgs.length,
    };
  },
});

/**
 * Get a single organization by ID with full details
 */
export const getOrganization = query({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    const org = await ctx.db.get(args.organizationId);
    if (!org || org.deletedAt) {
      return null;
    }

    // Get plan
    const planRecord = await ctx.db
      .query("organizationPlan")
      .withIndex("by_organization", (q) => q.eq("organizationId", org._id))
      .first();

    const plan = planRecord?.plan || "free";

    // Get members
    const organizers = await ctx.db
      .query("organizer")
      .withIndex("by_organization_id", (q) => q.eq("organizationId", org._id))
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const members = await Promise.all(
      organizers.map(async (organizer) => {
        const user = await ctx.db.get(organizer.userId);
        return {
          id: organizer._id,
          userId: organizer.userId,
          name: user?.name || "Unknown",
          email: user?.email || "",
          image: user?.image,
          level: organizer.level,
          joinedAt: organizer._creationTime,
        };
      })
    );

    // Get tests
    const tests = await ctx.db
      .query("test")
      .withIndex("by_organization_id", (q) => q.eq("organizationId", org._id))
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Get usage for current month
    const currentMonthStr = new Date().toISOString().slice(0, 7);
    const usage = await ctx.db
      .query("organizationUsage")
      .withIndex("by_organization_month", (q) =>
        q.eq("organizationId", org._id).eq("month", currentMonthStr)
      )
      .first();

    return {
      id: org._id,
      name: org.name,
      image: org.image,
      type: org.type,
      plan: plan.charAt(0).toUpperCase() + plan.slice(1),
      planRaw: plan,
      customLimits: planRecord?.customLimits,
      members,
      testsCount: tests.length,
      createdAt: org._creationTime,
      usage: usage ? {
        aiQuestionGeneration: usage.aiQuestionGeneration,
        aiTranslation: usage.aiTranslation,
        aiOptions: usage.aiOptions,
        aiAnalysis: usage.aiAnalysis,
        results: usage.results,
      } : null,
    };
  },
});

// ============================================================================
// MUTATIONS
// ============================================================================

/**
 * Update organization plan
 */
export const updateOrganizationPlan = mutation({
  args: {
    organizationId: v.id("organization"),
    plan: v.union(v.literal("free"), v.literal("pro"), v.literal("max")),
  },
  handler: async (ctx, args) => {
    const org = await ctx.db.get(args.organizationId);
    if (!org || org.deletedAt) {
      throw new ConvexError({ message: "Organization not found" });
    }

    // Find existing plan record
    const existingPlan = await ctx.db
      .query("organizationPlan")
      .withIndex("by_organization", (q) => q.eq("organizationId", args.organizationId))
      .first();

    const now = Date.now();

    if (existingPlan) {
      await ctx.db.patch(existingPlan._id, {
        plan: args.plan,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("organizationPlan", {
        organizationId: args.organizationId,
        plan: args.plan,
        createdAt: now,
        updatedAt: now,
      });
    }

    return { success: true };
  },
});

/**
 * Delete organization (soft delete)
 */
export const deleteOrganization = mutation({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    const org = await ctx.db.get(args.organizationId);
    if (!org) {
      throw new ConvexError({ message: "Organization not found" });
    }

    // Soft delete the organization
    await ctx.db.patch(args.organizationId, {
      deletedAt: Date.now(),
    });

    // Also soft delete all organizers
    const organizers = await ctx.db
      .query("organizer")
      .withIndex("by_organization_id", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    for (const organizer of organizers) {
      await ctx.db.patch(organizer._id, {
        deletedAt: Date.now(),
      });
    }

    return { success: true };
  },
});
