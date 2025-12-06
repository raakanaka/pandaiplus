import { internalMutation } from "../_generated/server";
import { v } from "convex/values";
import {
  createNotificationInternal,
  type NotificationMetadata,
} from "../common/notifications";
import { NOTIFICATION_TYPES } from "../common/notificationTypes";

/**
 * Validator for notification metadata
 */
const metadataValidator = v.optional(
  v.object({
    sectionName: v.optional(v.string()),
    reason: v.optional(v.string()),
    limit: v.optional(v.number()),
    current: v.optional(v.number()),
    memberName: v.optional(v.string()),
    memberEmail: v.optional(v.string()),
  })
);

/**
 * Internal mutation to create a notification.
 * Called via ctx.scheduler.runAfter(0, ...) from other mutations.
 * This is async to avoid blocking the main mutation flow.
 */
export const createNotification = internalMutation({
  args: {
    organizationId: v.id("organization"),
    type: v.string(),
    testId: v.optional(v.id("test")),
    testName: v.optional(v.string()),
    participantId: v.optional(v.id("users")),
    participantName: v.optional(v.string()),
    participantEmail: v.optional(v.string()),
    metadata: metadataValidator,
  },
  handler: async (ctx, args) => {
    // Validate that the type is a valid notification type
    const validTypes = Object.values(NOTIFICATION_TYPES);
    if (!validTypes.includes(args.type as typeof validTypes[number])) {
      console.warn(`Invalid notification type: ${args.type}`);
      return;
    }

    // Verify the organization exists
    const organization = await ctx.db.get(args.organizationId);
    if (!organization || organization.deletedAt) {
      console.warn(
        `Notification skipped - organization ${args.organizationId} not found or deleted`
      );
      return;
    }

    try {
      await createNotificationInternal(ctx, {
        organizationId: args.organizationId,
        type: args.type as typeof validTypes[number],
        testId: args.testId,
        testName: args.testName,
        participantId: args.participantId,
        participantName: args.participantName,
        participantEmail: args.participantEmail,
        metadata: args.metadata as NotificationMetadata | undefined,
      });
    } catch (error) {
      console.error("Failed to create notification:", error);
    }
  },
});

/**
 * Internal mutation to clean up old notifications.
 * Can be called from a cron job to periodically remove old data.
 */
export const cleanupOldNotifications = internalMutation({
  args: {
    olderThanDays: v.optional(v.number()), // Default: 30 days
  },
  handler: async (ctx, { olderThanDays = 30 }) => {
    const cutoffTime = Date.now() - olderThanDays * 24 * 60 * 60 * 1000;

    // Find old notification batches
    const oldBatches = await ctx.db
      .query("notificationBatch")
      .filter((q) => q.lt(q.field("lastEventAt"), cutoffTime))
      .collect();

    let deletedBatches = 0;
    let deletedNotifications = 0;
    let deletedReadRecords = 0;

    for (const batch of oldBatches) {
      // Delete associated notifications
      const notifications = await ctx.db
        .query("notification")
        .withIndex("by_batch_key", (q) => q.eq("batchKey", batch.batchKey))
        .collect();

      for (const notification of notifications) {
        await ctx.db.delete(notification._id);
        deletedNotifications++;
      }

      // Delete associated read records
      const readRecords = await ctx.db
        .query("notificationRead")
        .withIndex("by_batch", (q) => q.eq("notificationBatchId", batch._id))
        .collect();

      for (const record of readRecords) {
        await ctx.db.delete(record._id);
        deletedReadRecords++;
      }

      // Delete the batch
      await ctx.db.delete(batch._id);
      deletedBatches++;
    }

    console.log(
      `Notification cleanup: deleted ${deletedBatches} batches, ` +
        `${deletedNotifications} notifications, ${deletedReadRecords} read records`
    );

    return { deletedBatches, deletedNotifications, deletedReadRecords };
  },
});
