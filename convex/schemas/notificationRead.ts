import { defineTable } from "convex/server";
import { v } from "convex/values";

/**
 * Tracks per-organizer read status for organization-wide notifications.
 * Since notifications are organization-scoped, each organizer has their
 * own read/unread state for each notification batch.
 */
export const notificationRead = defineTable({
  organizerId: v.id("organizer"),
  notificationBatchId: v.id("notificationBatch"),
  readAt: v.number(),
})
  .index("by_organizer", ["organizerId"])
  .index("by_batch", ["notificationBatchId"])
  .index("by_organizer_batch", ["organizerId", "notificationBatchId"]);
