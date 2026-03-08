import { defineTable } from "convex/server";
import { v } from "convex/values";

export const test = defineTable({
  title: v.string(),
  type: v.optional(v.union(v.literal("live"), v.literal("self-paced"))), // Deprecated - kept for backward compatibility
  access: v.union(v.literal("public"), v.literal("private")),
  organizationId: v.id("organization"),
  showResultImmediately: v.optional(v.boolean()), // Deprecated - use resultsReleased instead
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

  // Pause control
  pausedAt: v.optional(v.number()),
  totalPausedDuration: v.optional(v.number()),

  // Duration mode
  useSectionDurations: v.optional(v.boolean()),

  // Access control fields
  password: v.optional(v.string()),
  allowedEmailDomains: v.optional(v.array(v.string())),
  allowedIpAddresses: v.optional(v.array(v.string())),

  // Randomization settings
  randomizeQuestions: v.optional(v.boolean()),
  randomizeAnswers: v.optional(v.boolean()),

  resultsReleased: v.optional(v.boolean()),

  // Super-Engine Assessment Features
  globalPassingGrade: v.optional(v.number()), // Minimum score required to pass overall
  timerMode: v.optional(
    v.union(
      v.literal("global"),        // standard 100 mins for whole test
      v.literal("strict-section"),// strictly timed per section (e.g TNI/POLRI)
      v.literal("per-question")   // strictly timed per question (e.g Psikotes)
    )
  ),
  isProctoringEnabled: v.optional(v.boolean()), // Master switch for anti-cheat
  proctoringSettings: v.optional(
    v.object({
      maxViolationsAllowed: v.number(), // Disqualified after X tab switches
      requireFullscreen: v.boolean(),
      disableCopyPaste: v.boolean(),
    })
  ),
}).index("by_organization_id", ["organizationId"]);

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

