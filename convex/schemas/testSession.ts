import { defineTable } from "convex/server";
import { v } from "convex/values";

export const testSession = defineTable({
  testId: v.id("test"),
  participantId: v.id("users"),
  startedAt: v.number(),
  finishedAt: v.optional(v.number()),
  deletedAt: v.optional(v.number()),
  testPassword: v.optional(v.string()),
  lastAccessAt: v.number(),
})
  .index("by_test_id", ["testId"])
  .index("by_participant_id", ["participantId"])
  .index("by_test_id_participant_id", ["testId", "participantId"]);