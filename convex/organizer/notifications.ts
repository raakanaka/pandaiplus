import { query, mutation } from "../_generated/server";
import { v } from "convex/values";
import { paginationOptsValidator } from "convex/server";
import { getCurrentOrganizationContext } from "../common/permissions";
import { TYPE_TO_PREFERENCE, type NotificationType } from "../common/notificationTypes";

/**
 * Get paginated notifications for the current organizer's organization.
 * Returns notification batches with read status per organizer.
 */
export const getNotifications = query({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, { paginationOpts }) => {
    const context = await getCurrentOrganizationContext(ctx);
    if (!context) {
      return { page: [], continueCursor: "", isDone: true };
    }

    // Get organizer's notification preferences to filter
    const preferences = await ctx.db
      .query("organizerNotificationPreferences")
      .withIndex("by_organizer", (q) => q.eq("organizerId", context.organizerId))
      .first();

    // Get notification batches for this organization, ordered by lastEventAt DESC
    const batches = await ctx.db
      .query("notificationBatch")
      .withIndex("by_organization_last_event", (q) =>
        q.eq("organizationId", context.organizationId)
      )
      .order("desc")
      .paginate(paginationOpts);

    // Filter batches based on preferences and add read status
    const batchesWithReadStatus = await Promise.all(
      batches.page
        .filter((batch) => {
          // Check if this notification type is enabled for this organizer
          if (!preferences) return true; // Default: all enabled

          const prefField = TYPE_TO_PREFERENCE[batch.type as NotificationType];
          if (!prefField) return true;

          const prefValue = preferences[prefField as keyof typeof preferences];
          // undefined means enabled (opt-out model)
          return prefValue !== false;
        })
        .map(async (batch) => {
          const readRecord = await ctx.db
            .query("notificationRead")
            .withIndex("by_organizer_batch", (q) =>
              q
                .eq("organizerId", context.organizerId)
                .eq("notificationBatchId", batch._id)
            )
            .first();

          return {
            ...batch,
            isRead: !!readRecord,
            readAt: readRecord?.readAt,
          };
        })
    );

    return {
      ...batches,
      page: batchesWithReadStatus,
    };
  },
});

/**
 * Get the count of unread notifications for the badge.
 * Returns 0 if not authenticated.
 */
export const getUnreadCount = query({
  handler: async (ctx) => {
    const context = await getCurrentOrganizationContext(ctx);
    if (!context) return 0;

    // Get organizer's notification preferences
    const preferences = await ctx.db
      .query("organizerNotificationPreferences")
      .withIndex("by_organizer", (q) => q.eq("organizerId", context.organizerId))
      .first();

    // Get all batch IDs for this org
    const batches = await ctx.db
      .query("notificationBatch")
      .withIndex("by_organization", (q) =>
        q.eq("organizationId", context.organizationId)
      )
      .collect();

    // Filter batches based on preferences
    const filteredBatches = batches.filter((batch) => {
      if (!preferences) return true;

      const prefField = TYPE_TO_PREFERENCE[batch.type as NotificationType];
      if (!prefField) return true;

      const prefValue = preferences[prefField as keyof typeof preferences];
      return prefValue !== false;
    });

    // Get read batch IDs for this organizer
    const readRecords = await ctx.db
      .query("notificationRead")
      .withIndex("by_organizer", (q) => q.eq("organizerId", context.organizerId))
      .collect();

    const readBatchIds = new Set(readRecords.map((r) => r.notificationBatchId));

    return filteredBatches.filter((b) => !readBatchIds.has(b._id)).length;
  },
});

/**
 * Mark a specific notification batch as read.
 */
export const markAsRead = mutation({
  args: {
    batchId: v.id("notificationBatch"),
  },
  handler: async (ctx, { batchId }) => {
    const context = await getCurrentOrganizationContext(ctx);
    if (!context) return;

    // Verify the batch exists and belongs to this organization
    const batch = await ctx.db.get(batchId);
    if (!batch || batch.organizationId !== context.organizationId) {
      return;
    }

    // Check if already marked as read
    const existingRead = await ctx.db
      .query("notificationRead")
      .withIndex("by_organizer_batch", (q) =>
        q.eq("organizerId", context.organizerId).eq("notificationBatchId", batchId)
      )
      .first();

    if (existingRead) {
      return; // Already read
    }

    // Mark as read
    await ctx.db.insert("notificationRead", {
      organizerId: context.organizerId,
      notificationBatchId: batchId,
      readAt: Date.now(),
    });
  },
});

/**
 * Mark all notifications as read for the current organizer.
 */
export const markAllAsRead = mutation({
  handler: async (ctx) => {
    const context = await getCurrentOrganizationContext(ctx);
    if (!context) return;

    // Get all batches for this organization
    const batches = await ctx.db
      .query("notificationBatch")
      .withIndex("by_organization", (q) =>
        q.eq("organizationId", context.organizationId)
      )
      .collect();

    // Get already read batch IDs
    const readRecords = await ctx.db
      .query("notificationRead")
      .withIndex("by_organizer", (q) => q.eq("organizerId", context.organizerId))
      .collect();

    const readBatchIds = new Set(readRecords.map((r) => r.notificationBatchId));

    // Mark unread batches as read
    const now = Date.now();
    for (const batch of batches) {
      if (!readBatchIds.has(batch._id)) {
        await ctx.db.insert("notificationRead", {
          organizerId: context.organizerId,
          notificationBatchId: batch._id,
          readAt: now,
        });
      }
    }
  },
});

/**
 * Get the current organizer's notification preferences.
 * Returns default values if no preferences are set.
 */
export const getPreferences = query({
  handler: async (ctx) => {
    const context = await getCurrentOrganizationContext(ctx);
    if (!context) return null;

    const preferences = await ctx.db
      .query("organizerNotificationPreferences")
      .withIndex("by_organizer", (q) => q.eq("organizerId", context.organizerId))
      .first();

    // Return with defaults (all enabled)
    return {
      participantJoined: preferences?.participantJoined ?? true,
      participantSubmitted: preferences?.participantSubmitted ?? true,
      suspiciousActivity: preferences?.suspiciousActivity ?? true,
      testAutoActivated: preferences?.testAutoActivated ?? true,
      testAutoFinished: preferences?.testAutoFinished ?? true,
      submissionsReadyForGrading: preferences?.submissionsReadyForGrading ?? true,
      memberJoined: preferences?.memberJoined ?? true,
      concurrentParticipantsLimitReached:
        preferences?.concurrentParticipantsLimitReached ?? true,
      activeTestsLimitReached: preferences?.activeTestsLimitReached ?? true,
      aiGenerationLimitReached: preferences?.aiGenerationLimitReached ?? true,
    };
  },
});

/**
 * Update the current organizer's notification preferences.
 */
export const updatePreferences = mutation({
  args: {
    participantJoined: v.optional(v.boolean()),
    participantSubmitted: v.optional(v.boolean()),
    suspiciousActivity: v.optional(v.boolean()),
    testAutoActivated: v.optional(v.boolean()),
    testAutoFinished: v.optional(v.boolean()),
    submissionsReadyForGrading: v.optional(v.boolean()),
    memberJoined: v.optional(v.boolean()),
    concurrentParticipantsLimitReached: v.optional(v.boolean()),
    activeTestsLimitReached: v.optional(v.boolean()),
    aiGenerationLimitReached: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const context = await getCurrentOrganizationContext(ctx);
    if (!context) return;

    const existing = await ctx.db
      .query("organizerNotificationPreferences")
      .withIndex("by_organizer", (q) => q.eq("organizerId", context.organizerId))
      .first();

    const now = Date.now();

    if (existing) {
      // Update existing preferences
      await ctx.db.patch(existing._id, {
        ...args,
        updatedAt: now,
      });
    } else {
      // Create new preferences
      await ctx.db.insert("organizerNotificationPreferences", {
        organizerId: context.organizerId,
        ...args,
        updatedAt: now,
      });
    }
  },
});
