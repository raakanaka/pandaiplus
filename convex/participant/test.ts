import { v } from "convex/values";
import { query, mutation } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { ConvexError } from "convex/values";

export const getById = query({
  args: {
    id: v.string(),
  },
  handler: async (ctx, args) => {
    const test = await ctx.db
      .query("test")
      .withIndex("by_id", (q) => q.eq("_id", args.id as Id<"test">))
      .first();

    if (!test) {
      return null;
    }

    return {
      ...test,
      password: undefined,
    };
  },
});

export const getOrganizationInfoByTestId = query({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const test = await ctx.db.get(args.testId);
    if (!test) {
      return null;
    }

    const organization = await ctx.db.get(test.organizationId);
    if (!organization) {
      return null;
    }

    return {
      name: organization.name,
      image: organization.image,
    };
  },
});
