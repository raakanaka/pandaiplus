import { defineTable } from "convex/server";
import { v } from "convex/values";

/**
 * Pre-computed batches of notifications for efficient querying.
 * Updated incrementally as new notification events occur.
 * This is what gets displayed in the notification UI.
 */
export const notificationBatch = defineTable({
  organizationId: v.id("organization"),
  batchKey: v.string(), // same as notification.batchKey
  type: v.string(), // notification type

  // Batch aggregates
  count: v.number(), // total events in this batch

  // Representative data (from the events)
  testId: v.optional(v.id("test")),
  testName: v.optional(v.string()),

  // For display: list of participant names (up to 3 for preview)
  // e.g., "John, Jane, and 3 others joined..."
  participantPreviews: v.optional(
    v.array(
      v.object({
        name: v.optional(v.string()),
        email: v.optional(v.string()),
      })
    )
  ),

  // Additional context for specific notification types
  metadata: v.optional(
    v.object({
      sectionName: v.optional(v.string()),
      reason: v.optional(v.string()),
      limit: v.optional(v.number()),
      current: v.optional(v.number()),
      memberName: v.optional(v.string()),
      memberEmail: v.optional(v.string()),
    })
  ),

  // Timestamps
  firstEventAt: v.number(), // when batch started
  lastEventAt: v.number(), // most recent event in batch
  expiresAt: v.number(), // when this batch window closes (for new batch creation)
})
  .index("by_organization", ["organizationId"])
  .index("by_batch_key", ["batchKey"])
  .index("by_organization_last_event", ["organizationId", "lastEventAt"])
  .index("by_organization_type_test", ["organizationId", "type", "testId"]);
