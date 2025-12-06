import { defineTable } from "convex/server";
import { v } from "convex/values";

/**
 * Per-organizer notification preferences.
 * Allows each organizer to control which notification types they receive.
 * All fields default to true if not set (opt-out model).
 */
export const organizerNotificationPreferences = defineTable({
  organizerId: v.id("organizer"),

  // Participant Activity
  participantJoined: v.optional(v.boolean()), // default: true
  participantSubmitted: v.optional(v.boolean()), // default: true
  suspiciousActivity: v.optional(v.boolean()), // default: true

  // Test Lifecycle
  testAutoActivated: v.optional(v.boolean()), // default: true
  testAutoFinished: v.optional(v.boolean()), // default: true
  submissionsReadyForGrading: v.optional(v.boolean()), // default: true

  // Organization/Team
  memberJoined: v.optional(v.boolean()), // default: true

  // Usage/Limits
  concurrentParticipantsLimitReached: v.optional(v.boolean()), // default: true
  activeTestsLimitReached: v.optional(v.boolean()), // default: true
  aiGenerationLimitReached: v.optional(v.boolean()), // default: true

  updatedAt: v.number(),
}).index("by_organizer", ["organizerId"]);
