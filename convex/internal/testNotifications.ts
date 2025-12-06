import { internalAction, internalMutation } from "../_generated/server";
import { v } from "convex/values";
import { internal } from "../_generated/api";
import { NOTIFICATION_TYPES } from "../common/notificationTypes";

const FAKE_NAMES = [
  "John Doe",
  "Jane Smith",
  "Mike Johnson",
  "Sarah Williams",
  "David Brown",
  "Emily Davis",
  "Chris Wilson",
  "Amanda Taylor",
  "James Anderson",
  "Lisa Martinez",
  "Robert Garcia",
  "Jennifer Lee",
];

/**
 * Simulates participants joining a test for notification testing.
 * Run this from the Convex dashboard to test notification batching.
 *
 * Example batches:
 * [
 *   { "delaySeconds": 0, "count": 6 },
 *   { "delaySeconds": 30, "count": 5 },
 *   { "delaySeconds": 60, "count": 3 }
 * ]
 */
export const simulateParticipantsJoining = internalAction({
  args: {
    organizationId: v.id("organization"),
    testId: v.id("test"),
    testName: v.string(),
    batches: v.array(
      v.object({
        delaySeconds: v.number(),
        count: v.number(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const { organizationId, testId, testName, batches } = args;

    console.log(`Starting notification simulation for test: ${testName}`);
    console.log(`Total batches: ${batches.length}`);

    let totalParticipants = 0;
    const results: { batch: number; count: number; delay: number }[] = [];

    for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
      const batch = batches[batchIndex];

      // Wait for delay (skip if 0)
      if (batch.delaySeconds > 0) {
        console.log(`Waiting ${batch.delaySeconds} seconds before batch ${batchIndex + 1}...`);
        await new Promise((resolve) => setTimeout(resolve, batch.delaySeconds * 1000));
      }

      // Send notifications for this batch
      console.log(`Sending batch ${batchIndex + 1}: ${batch.count} participants`);
      for (let i = 0; i < batch.count; i++) {
        const nameIndex = (totalParticipants + i) % FAKE_NAMES.length;
        await ctx.runMutation(internal.internal.notifications.createNotification, {
          organizationId,
          type: NOTIFICATION_TYPES.PARTICIPANT_JOINED,
          testId,
          testName,
          participantName: FAKE_NAMES[nameIndex],
          participantEmail: `participant${totalParticipants + i + 1}@example.com`,
        });
      }

      results.push({
        batch: batchIndex + 1,
        count: batch.count,
        delay: batch.delaySeconds,
      });
      totalParticipants += batch.count;
    }

    console.log("Simulation complete!");
    return {
      batches: results,
      totalParticipants,
    };
  },
});

/**
 * Cleans up all notification data for an organization.
 * Use this before testing to start fresh.
 */
export const cleanupNotifications = internalMutation({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, { organizationId }) => {
    // Delete all notification batches for this org
    const batches = await ctx.db
      .query("notificationBatch")
      .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
      .collect();

    for (const batch of batches) {
      // Delete read records
      const reads = await ctx.db
        .query("notificationRead")
        .withIndex("by_batch", (q) => q.eq("notificationBatchId", batch._id))
        .collect();
      for (const read of reads) {
        await ctx.db.delete(read._id);
      }
      await ctx.db.delete(batch._id);
    }

    // Delete all notifications for this org
    const notifications = await ctx.db
      .query("notification")
      .withIndex("by_organization", (q) => q.eq("organizationId", organizationId))
      .collect();

    for (const n of notifications) {
      await ctx.db.delete(n._id);
    }

    return {
      deletedBatches: batches.length,
      deletedNotifications: notifications.length,
    };
  },
});

/**
 * Quick test: Sends a single notification for testing
 */
export const sendTestNotification = internalAction({
  args: {
    organizationId: v.id("organization"),
    testId: v.optional(v.id("test")),
    testName: v.optional(v.string()),
    type: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.runMutation(internal.internal.notifications.createNotification, {
      organizationId: args.organizationId,
      type: args.type,
      testId: args.testId,
      testName: args.testName,
      participantName: "Test User",
      participantEmail: "test@example.com",
    });

    return { success: true };
  },
});
