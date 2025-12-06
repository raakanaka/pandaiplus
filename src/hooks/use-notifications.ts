import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";

/**
 * Hook for managing notifications in the organizer dashboard.
 * Provides real-time notifications, unread count, and actions.
 */
export function useNotifications() {
  const {
    results: notifications,
    status,
    loadMore,
    isLoading,
  } = usePaginatedQuery(
    api.organizer.notifications.getNotifications,
    {},
    { initialNumItems: 20 }
  );

  const unreadCount = useQuery(api.organizer.notifications.getUnreadCount);
  const markAsRead = useMutation(api.organizer.notifications.markAsRead);
  const markAllAsRead = useMutation(api.organizer.notifications.markAllAsRead);

  const handleMarkAsRead = async (batchId: Id<"notificationBatch">) => {
    await markAsRead({ batchId });
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  return {
    notifications: notifications ?? [],
    status,
    loadMore,
    isLoading,
    unreadCount: unreadCount ?? 0,
    markAsRead: handleMarkAsRead,
    markAllAsRead: handleMarkAllAsRead,
  };
}
