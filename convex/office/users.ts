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
 * List all users with filtering and pagination
 */
export const listUsers = query({
  args: {
    search: v.optional(v.string()),
    limit: v.optional(v.number()),
    cursor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 20;

    // Get all users (not anonymous)
    let users = await ctx.db
      .query("users")
      .filter((q) => q.neq(q.field("isAnonymous"), true))
      .order("desc")
      .collect();

    // Filter by search if specified
    if (args.search && args.search.trim() !== "") {
      const searchLower = args.search.toLowerCase();
      users = users.filter(
        (user) =>
          user.name?.toLowerCase().includes(searchLower) ||
          false ||
          user.email?.toLowerCase().includes(searchLower) ||
          false
      );
    }

    // Simple pagination using cursor (user ID)
    let startIndex = 0;
    if (args.cursor) {
      const cursorIndex = users.findIndex((u) => u._id === args.cursor);
      if (cursorIndex !== -1) {
        startIndex = cursorIndex + 1;
      }
    }

    const paginatedUsers = users.slice(startIndex, startIndex + limit);
    const hasMore = startIndex + limit < users.length;
    const nextCursor = hasMore
      ? paginatedUsers[paginatedUsers.length - 1]?._id
      : undefined;

    // Enrich with organization counts
    const enrichedUsers = await Promise.all(
      paginatedUsers.map(async (user) => {
        // Get organization count
        const organizers = await ctx.db
          .query("organizer")
          .withIndex("by_user_id", (q) => q.eq("userId", user._id))
          .filter((q) => q.eq(q.field("deletedAt"), undefined))
          .collect();

        // Get test attempts count
        const attempts = await ctx.db
          .query("testAttempt")
          .filter((q) =>
            q.and(
              q.eq(q.field("participantId"), user._id),
              q.eq(q.field("deletedAt"), undefined)
            )
          )
          .collect();

        return {
          id: user._id,
          name: user.name || "Unnamed",
          email: user.email || "",
          image: user.image,
          isVerified: !!user.emailVerificationTime,
          organizations: organizers.length,
          testAttempts: attempts.length,
          createdAt: user._creationTime,
          created: formatRelativeTime(user._creationTime),
        };
      })
    );

    return {
      users: enrichedUsers,
      hasMore,
      nextCursor,
      total: users.length,
    };
  },
});

/**
 * Get a single user by ID with full details
 */
export const getUser = query({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      return null;
    }

    // Get organizations
    const organizers = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", user._id))
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const organizations = await Promise.all(
      organizers.map(async (organizer) => {
        const org = await ctx.db.get(organizer.organizationId);
        if (!org || org.deletedAt) return null;

        // Get plan
        const planRecord = await ctx.db
          .query("organizationPlan")
          .withIndex("by_organization", (q) => q.eq("organizationId", org._id))
          .first();

        return {
          id: org._id,
          name: org.name,
          image: org.image,
          level: organizer.level,
          plan: planRecord?.plan || "free",
        };
      })
    );

    // Get test attempts
    const attempts = await ctx.db
      .query("testAttempt")
      .filter((q) =>
        q.and(
          q.eq(q.field("participantId"), user._id),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .order("desc")
      .take(10);

    const recentAttempts = await Promise.all(
      attempts.map(async (attempt) => {
        const test = await ctx.db.get(attempt.testId);
        return {
          id: attempt._id,
          testId: attempt.testId,
          testTitle: test?.title || "Unknown Test",
          startedAt: attempt.startedAt,
          finishedAt: attempt.finishedAt,
          isCompleted: !!attempt.finishedAt,
        };
      })
    );

    return {
      id: user._id,
      name: user.name || "Unnamed",
      email: user.email || "",
      image: user.image,
      bio: user.bio,
      isVerified: !!user.emailVerificationTime,
      isAnonymous: user.isAnonymous,
      organizations: organizations.filter(Boolean),
      recentAttempts,
      createdAt: user._creationTime,
      polarCustomerId: user.polarCustomerId,
    };
  },
});

/**
 * Get user statistics
 */
export const getUserStats = query({
  args: {},
  handler: async (ctx) => {
    const thisMonthStart = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1
    ).getTime();
    const lastMonthStart = new Date(
      new Date().getFullYear(),
      new Date().getMonth() - 1,
      1
    ).getTime();

    // Get all users (not anonymous)
    const allUsers = await ctx.db
      .query("users")
      .filter((q) => q.neq(q.field("isAnonymous"), true))
      .collect();

    // Count verified users
    const verifiedUsers = allUsers.filter((u) => !!u.emailVerificationTime);

    // This month's new users
    const thisMonthUsers = allUsers.filter(
      (u) => u._creationTime >= thisMonthStart
    );

    // Last month's new users
    const lastMonthUsers = allUsers.filter(
      (u) =>
        u._creationTime >= lastMonthStart && u._creationTime < thisMonthStart
    );

    // Users with organizations
    const organizers = await ctx.db.query("organizer").collect();
    const usersWithOrgs = new Set(organizers.map((o) => o.userId));

    return {
      total: allUsers.length,
      verified: verifiedUsers.length,
      unverified: allUsers.length - verifiedUsers.length,
      withOrganizations: usersWithOrgs.size,
      newThisMonth: thisMonthUsers.length,
      newLastMonth: lastMonthUsers.length,
    };
  },
});

// ============================================================================
// MUTATIONS
// ============================================================================

/**
 * Delete user and related data
 * Note: This is a destructive operation
 */
export const deleteUser = mutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new ConvexError({ message: "User not found" });
    }

    // Remove from all organizations
    const organizers = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", args.userId))
      .collect();

    for (const organizer of organizers) {
      await ctx.db.patch(organizer._id, {
        deletedAt: Date.now(),
      });
    }

    // Delete the user record
    // Note: We're doing a hard delete here since auth tables don't use soft delete
    await ctx.db.delete(args.userId);

    return { success: true };
  },
});
