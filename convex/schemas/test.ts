import { defineTable } from "convex/server";
import { v } from "convex/values";

export const test = defineTable({
  title: v.string(),
  type: v.optional(v.union(v.literal("live"), v.literal("self-paced"))), // Deprecated - kept for backward compatibility
  access: v.union(v.literal("public"), v.literal("private")),
  organizationId: v.id("organization"),
  showResultImmediately: v.boolean(),
  isPublished: v.boolean(),
  description: v.optional(v.string()),
  createdByOrganizerId: v.id("organizer"),
  heldAt: v.optional(v.string()),
  finishedAt: v.optional(v.number()),
  deletedAt: v.optional(v.number()),

  // Scheduling fields
  scheduledStartAt: v.optional(v.number()),
  scheduledEndAt: v.optional(v.number()),

  // Job IDs for cancellation
  activationJobId: v.optional(v.id("_scheduled_functions")),
  finishJobId: v.optional(v.id("_scheduled_functions")),

  // Stop/Cancel reason
  stoppedReason: v.optional(v.string()),

  // Duration mode
  useSectionDurations: v.optional(v.boolean()),

  // Access control fields
  password: v.optional(v.string()),
  allowedEmailDomains: v.optional(v.array(v.string())),
  allowedIpAddresses: v.optional(v.array(v.string())),
}).index("by_organization_id", ["organizationId"]);

export const testPresence = defineTable({
  testId: v.id("test"),
  participantId: v.string(),
  latestJoinedAt: v.number(),
  present: v.boolean(),
  deletedAt: v.optional(v.number()),
  data: v.any()
})
  .index("by_test_id_present_join", [
    "testId",
    "present",
    "latestJoinedAt",
  ])
  .index("by_test_id_present_particiapnt", ["testId", "participantId"]);

export const testPresenceHeartbeats = defineTable({
  participantId: v.string(),
  testId: v.id("test"),
  markAsGone: v.id("_scheduled_functions"),
}).index("by_participant_test", ["participantId", "testId"]);

export const testParticipant = defineTable({
  testId: v.id("test"),
  email: v.string(),
  addedAt: v.number(),
  deletedAt: v.optional(v.number()),
})
  .index("by_test_id", ["testId"])
  .index("by_email", ["email"])
  .index("by_test_id_email", ["testId", "email"]);

export const testParticipantGroup = defineTable({
  testId: v.id("test"),
  userGroupId: v.id("userGroup"),
  addedAt: v.number(),
  deletedAt: v.optional(v.number()),
})
  .index("by_test_id", ["testId"])
  .index("by_user_group_id", ["userGroupId"]);

