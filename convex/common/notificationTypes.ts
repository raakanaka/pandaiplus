/**
 * Notification type definitions and configuration for the notification system.
 */

export const NOTIFICATION_TYPES = {
  // Participant Activity
  PARTICIPANT_JOINED: "participant_joined",
  PARTICIPANT_SUBMITTED: "participant_submitted",
  SUSPICIOUS_ACTIVITY: "suspicious_activity",

  // Test Lifecycle
  TEST_AUTO_ACTIVATED: "test_auto_activated",
  TEST_AUTO_FINISHED: "test_auto_finished",
  SUBMISSIONS_READY: "submissions_ready",

  // Organization/Team
  MEMBER_JOINED: "member_joined",

  // Usage/Limits
  CONCURRENT_PARTICIPANTS_LIMIT: "concurrent_participants_limit",
  ACTIVE_TESTS_LIMIT: "active_tests_limit",
  AI_GENERATION_LIMIT: "ai_generation_limit",
} as const;

export type NotificationType =
  (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES];

/**
 * Batching configuration per notification type.
 * windowMinutes: How long events are grouped together (0 = no batching)
 * maxPreviewCount: How many participant names to store for preview display
 */
export const BATCH_CONFIG: Record<
  NotificationType,
  { windowMinutes: number; maxPreviewCount: number }
> = {
  // Participant Activity - batch within 5 minutes, show up to 3 names
  participant_joined: { windowMinutes: 5, maxPreviewCount: 3 },
  participant_submitted: { windowMinutes: 5, maxPreviewCount: 3 },
  suspicious_activity: { windowMinutes: 10, maxPreviewCount: 5 },

  // Test Lifecycle - no batching (each event is important)
  test_auto_activated: { windowMinutes: 0, maxPreviewCount: 0 },
  test_auto_finished: { windowMinutes: 0, maxPreviewCount: 0 },
  submissions_ready: { windowMinutes: 0, maxPreviewCount: 0 },

  // Organization - batch within 1 hour
  member_joined: { windowMinutes: 60, maxPreviewCount: 3 },

  // Usage/Limits - batch within 30 minutes (prevent spam)
  concurrent_participants_limit: { windowMinutes: 30, maxPreviewCount: 0 },
  active_tests_limit: { windowMinutes: 30, maxPreviewCount: 0 },
  ai_generation_limit: { windowMinutes: 60, maxPreviewCount: 0 },
};

/**
 * Maps notification types to their corresponding preference field names.
 * Used to check if an organizer has enabled a specific notification type.
 */
export const TYPE_TO_PREFERENCE: Record<NotificationType, string> = {
  participant_joined: "participantJoined",
  participant_submitted: "participantSubmitted",
  suspicious_activity: "suspiciousActivity",
  test_auto_activated: "testAutoActivated",
  test_auto_finished: "testAutoFinished",
  submissions_ready: "submissionsReadyForGrading",
  member_joined: "memberJoined",
  concurrent_participants_limit: "concurrentParticipantsLimitReached",
  active_tests_limit: "activeTestsLimitReached",
  ai_generation_limit: "aiGenerationLimitReached",
};

/**
 * Category groupings for the preferences UI.
 */
export const NOTIFICATION_CATEGORIES = {
  participantActivity: {
    label: "Participant Activity",
    types: [
      NOTIFICATION_TYPES.PARTICIPANT_JOINED,
      NOTIFICATION_TYPES.PARTICIPANT_SUBMITTED,
      NOTIFICATION_TYPES.SUSPICIOUS_ACTIVITY,
    ],
  },
  testLifecycle: {
    label: "Test Lifecycle",
    types: [
      NOTIFICATION_TYPES.TEST_AUTO_ACTIVATED,
      NOTIFICATION_TYPES.TEST_AUTO_FINISHED,
      NOTIFICATION_TYPES.SUBMISSIONS_READY,
    ],
  },
  organization: {
    label: "Organization",
    types: [NOTIFICATION_TYPES.MEMBER_JOINED],
  },
  usageLimits: {
    label: "Usage & Limits",
    types: [
      NOTIFICATION_TYPES.CONCURRENT_PARTICIPANTS_LIMIT,
      NOTIFICATION_TYPES.ACTIVE_TESTS_LIMIT,
      NOTIFICATION_TYPES.AI_GENERATION_LIMIT,
    ],
  },
} as const;

/**
 * Human-readable labels for notification types.
 */
export const NOTIFICATION_LABELS: Record<NotificationType, string> = {
  participant_joined: "Participant Joined",
  participant_submitted: "Test Submitted",
  suspicious_activity: "Suspicious Activity",
  test_auto_activated: "Test Started (Scheduled)",
  test_auto_finished: "Test Ended (Scheduled)",
  submissions_ready: "Submissions Ready for Grading",
  member_joined: "New Team Member",
  concurrent_participants_limit: "Concurrent Participants Limit",
  active_tests_limit: "Active Tests Limit",
  ai_generation_limit: "AI Generation Limit",
};

/**
 * Descriptions for notification types (for preferences UI).
 */
export const NOTIFICATION_DESCRIPTIONS: Record<NotificationType, string> = {
  participant_joined: "When a participant starts taking a test",
  participant_submitted: "When a participant completes all sections",
  suspicious_activity: "When tab switching is detected during a test",
  test_auto_activated: "When a scheduled test goes live",
  test_auto_finished: "When a scheduled test ends",
  submissions_ready: "When submissions need manual grading",
  member_joined: "When someone accepts an invitation to join",
  concurrent_participants_limit: "When participant limit is reached",
  active_tests_limit: "When you can't publish more tests",
  ai_generation_limit: "When AI generation quota is reached",
};
