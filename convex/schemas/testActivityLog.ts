import { defineTable } from "convex/server";
import { v } from "convex/values";

export const testActivityLog = defineTable({
  testId: v.id("test"),
  participantId: v.optional(v.id("users")),
  participantName: v.optional(v.string()),
  participantEmail: v.optional(v.string()),
  eventType: v.string(), // participant_joined, section_completed, test_submitted, test_paused, test_resumed, time_extended, test_ended, tab_hidden, tab_visible
  metadata: v.optional(
    v.object({
      sectionName: v.optional(v.string()),
      sectionId: v.optional(v.id("testSection")),
      minutes: v.optional(v.number()),
      reason: v.optional(v.string()),
    })
  ),
  timestamp: v.number(),
})
  .index("by_test", ["testId"])
  .index("by_test_timestamp", ["testId", "timestamp"]);
