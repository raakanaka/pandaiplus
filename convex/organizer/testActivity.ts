import { v } from "convex/values";
import { query } from "../_generated/server";
import { paginationOptsValidator } from "convex/server";
import { checkTestOwnership } from "./test";

/**
 * Get activity log for a test with pagination, search, and filter support
 */
export const getActivityLog = query({
  args: {
    testId: v.id("test"),
    paginationOpts: paginationOptsValidator,
    search: v.optional(v.string()),
    eventType: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check test ownership
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      return { page: [], continueCursor: "", isDone: true };
    }

    // Fetch all activities for this test
    let activities = await ctx.db
      .query("testActivityLog")
      .withIndex("by_test", (q) => q.eq("testId", args.testId))
      .collect();

    // Apply event type filter
    if (args.eventType) {
      activities = activities.filter(
        (activity) => activity.eventType === args.eventType
      );
    }

    // Apply search filter (participant name/email)
    const searchQuery = args.search?.toLowerCase().trim();
    if (searchQuery) {
      activities = activities.filter((activity) => {
        const name = (activity.participantName || "").toLowerCase();
        const email = (activity.participantEmail || "").toLowerCase();
        return name.includes(searchQuery) || email.includes(searchQuery);
      });
    }

    // Sort by timestamp DESC (latest first)
    activities.sort((a, b) => b.timestamp - a.timestamp);

    // Manual pagination
    const { numItems, cursor } = args.paginationOpts;
    const startIndex = cursor ? parseInt(cursor as string) : 0;
    const endIndex = startIndex + numItems;
    const page = activities.slice(startIndex, endIndex);
    const hasMore = endIndex < activities.length;

    return {
      page,
      continueCursor: hasMore ? endIndex.toString() : "",
      isDone: !hasMore,
    };
  },
});
