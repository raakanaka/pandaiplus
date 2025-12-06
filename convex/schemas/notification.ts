import { defineTable } from "convex/server";
import { v } from "convex/values";

/**
 * Individual notification events that get batched for display.
 * Each event is stored separately but grouped by batchKey for the UI.
 */
export const notification = defineTable({
  organizationId: v.id("organization"),
  type: v.string(), // notification event type (from notificationTypes.ts)

  // Batching key - notifications with same key get grouped
  // Format: "{type}:{testId}:{timeWindowBucket}" or "{type}:{timeWindowBucket}"
  batchKey: v.string(),

  // Context data (varies by notification type)
  testId: v.optional(v.id("test")),
  testName: v.optional(v.string()),
  participantId: v.optional(v.id("users")),
  participantName: v.optional(v.string()),
  participantEmail: v.optional(v.string()),

  // Additional metadata for specific notification types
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

  createdAt: v.number(),
})
  .index("by_organization", ["organizationId"])
  .index("by_batch_key", ["batchKey"])
  .index("by_organization_created", ["organizationId", "createdAt"]);
