import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

/**
 * Internal query to get user by ID
 * Used by Polar webhook handlers to find the user's organization
 */
export const getUserById = internalQuery({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});

/**
 * Internal query to get user by Polar customer ID
 * Used by Polar webhook handlers to find the user from a Polar customer
 */
export const getUserByPolarCustomerId = internalQuery({
  args: {
    polarCustomerId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("polarCustomerId", (q) => q.eq("polarCustomerId", args.polarCustomerId))
      .unique();
  },
});

/**
 * Internal mutation to save Polar customer ID on user
 * Called after creating a Polar customer during checkout
 */
export const savePolarCustomerId = internalMutation({
  args: {
    userId: v.id("users"),
    polarCustomerId: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      polarCustomerId: args.polarCustomerId,
    });
  },
});

/**
 * Internal query to get current user info for Polar
 * Used by Polar client's getUserInfo function
 */
export const getCurrentUserForPolar = internalQuery({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return { userId: "", email: "" };
    }

    const user = await ctx.db.get(userId);
    if (!user) {
      return { userId: "", email: "" };
    }

    return {
      userId: userId as string,
      email: user.email ?? "",
    };
  },
});
