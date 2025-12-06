import { useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";

const BASE_TITLE = "Evaly Dashboard";

/**
 * Updates the document title to show unread notification count.
 * Example: "(5) Evaly Dashboard" when there are 5 unread notifications.
 */
export function useNotificationTitle() {
  const unreadCount = useQuery(api.organizer.notifications.getUnreadCount);

  useEffect(() => {
    if (unreadCount === undefined) return;

    if (unreadCount > 0) {
      document.title = `(${unreadCount > 99 ? "99+" : unreadCount}) ${BASE_TITLE}`;
    } else {
      document.title = BASE_TITLE;
    }

    return () => {
      document.title = BASE_TITLE;
    };
  }, [unreadCount]);
}
