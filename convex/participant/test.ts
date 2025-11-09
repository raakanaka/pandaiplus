import { v } from "convex/values";
import { query, mutation } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { ConvexError } from "convex/values";

export const getById = query({
  args: {
    id: v.string(),
  },
  handler: async (ctx, args) => {
    const test = await ctx.db.query("test").withIndex("by_id", (q) => q.eq("_id", args.id as Id<"test">)).first();

    if (!test) {
      return null;
    }

    // Return test without password field
    return {
      ...test,
      password: undefined,
      hasPassword: Boolean(test.password && test.password.length > 0),
    };
  },
});

export const verifyTestPassword = mutation({
  args: {
    testId: v.id("test"),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const test = await ctx.db.get(args.testId);

      if (!test) {
        throw new ConvexError({ message: "Test not found" });
      }

      // Check if password matches
      const isMatch = test.password === args.password;
      console.log("Password verification attempt:", {
        testId: args.testId,
        hasPassword: !!test.password,
        passwordLength: args.password.length,
        isMatch,
      });

      return isMatch;
    } catch (error) {
      console.error("Error in verifyTestPassword:", error);
      throw error;
    }
  },
});
