import type { Doc } from "@convex/_generated/dataModel";

type NotificationBatch = Doc<"notificationBatch">;

/**
 * Formats a notification batch into a human-readable message.
 */
export function formatNotificationMessage(batch: NotificationBatch): string {
  const { type, count, testName, participantPreviews, metadata } = batch;

  switch (type) {
    case "participant_joined":
      if (count === 1 && participantPreviews?.[0]?.name) {
        return `${participantPreviews[0].name} joined ${testName || "a test"}`;
      }
      return `${count} participant${count === 1 ? "" : "s"} joined ${testName || "a test"}`;

    case "participant_submitted":
      if (count === 1 && participantPreviews?.[0]?.name) {
        return `${participantPreviews[0].name} submitted ${testName || "a test"}`;
      }
      return `${count} participant${count === 1 ? "" : "s"} submitted ${testName || "a test"}`;

    case "suspicious_activity":
      return `${count} suspicious ${count === 1 ? "activity" : "activities"} detected in ${testName || "a test"}`;

    case "test_auto_activated":
      return `${testName || "A test"} has started (scheduled)`;

    case "test_auto_finished":
      return `${testName || "A test"} has ended (scheduled)`;

    case "submissions_ready":
      return `${count} submission${count === 1 ? "" : "s"} ready for grading in ${testName || "a test"}`;

    case "member_joined":
      if (metadata?.memberName) {
        return `${metadata.memberName} joined your organization`;
      }
      return "A new member joined your organization";

    case "concurrent_participants_limit":
      if (metadata?.current && metadata?.limit) {
        return `Concurrent participants limit reached (${metadata.current}/${metadata.limit})`;
      }
      return "Concurrent participants limit reached";

    case "active_tests_limit":
      if (metadata?.current && metadata?.limit) {
        return `Active tests limit reached (${metadata.current}/${metadata.limit})`;
      }
      return "Active tests limit reached";

    case "ai_generation_limit":
      return "AI generation limit reached for this month";

    default:
      return "New notification";
  }
}

/**
 * Returns the relative time string for a notification.
 */
export function getRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) {
    return "just now";
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  if (hours < 24) {
    return `${hours}h ago`;
  }
  if (days < 7) {
    return `${days}d ago`;
  }
  return new Date(timestamp).toLocaleDateString();
}

/**
 * Returns the icon name for a notification type.
 */
export function getNotificationIcon(
  type: string
): "user" | "check" | "warning" | "play" | "stop" | "clipboard" | "users" | "gauge" | "sparkle" {
  switch (type) {
    case "participant_joined":
      return "user";
    case "participant_submitted":
      return "check";
    case "suspicious_activity":
      return "warning";
    case "test_auto_activated":
      return "play";
    case "test_auto_finished":
      return "stop";
    case "submissions_ready":
      return "clipboard";
    case "member_joined":
      return "users";
    case "concurrent_participants_limit":
    case "active_tests_limit":
      return "gauge";
    case "ai_generation_limit":
      return "sparkle";
    default:
      return "user";
  }
}

/**
 * Returns the URL to navigate to when clicking a notification.
 */
export function getNotificationUrl(batch: NotificationBatch): string | null {
  const { type, testId } = batch;

  switch (type) {
    case "participant_joined":
    case "participant_submitted":
    case "suspicious_activity":
      return testId ? `/app/tests/${testId}/monitor` : null;

    case "test_auto_activated":
      return testId ? `/app/tests/${testId}` : null;

    case "test_auto_finished":
      return testId ? `/app/tests/${testId}/results` : null;

    case "submissions_ready":
      return testId ? `/app/tests/${testId}/results` : null;

    case "member_joined":
      return "/app/settings?tab=team";

    case "concurrent_participants_limit":
    case "active_tests_limit":
    case "ai_generation_limit":
      return "/app/settings?tab=billing";

    default:
      return null;
  }
}
