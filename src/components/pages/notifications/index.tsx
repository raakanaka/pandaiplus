import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { usePaginatedQuery } from "convex-helpers/react/cache";
import { motion } from "motion/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { NotificationItem } from "@/components/shared/notifications/notification-item";
import { NotificationEmpty } from "@/components/shared/notifications/notification-empty";
import { NOTIFICATION_CATEGORIES } from "@convex/common/notificationTypes";

type FilterType = "all" | "unread" | "participantActivity" | "testLifecycle" | "organization" | "usageLimits";

const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "participantActivity", label: "Participant" },
  { value: "testLifecycle", label: "Test Lifecycle" },
  { value: "organization", label: "Organization" },
  { value: "usageLimits", label: "Limits" },
];

export default function NotificationsPage() {
  const [filter, setFilter] = useState<FilterType>("all");

  const { results, status, loadMore } = usePaginatedQuery(
    api.organizer.notifications.getNotifications,
    {},
    { initialNumItems: 20 }
  );

  const notifications = results ?? [];
  const isLoading = status === "LoadingFirstPage";

  const unreadCount = useQuery(api.organizer.notifications.getUnreadCount);
  const markAsRead = useMutation(api.organizer.notifications.markAsRead);
  const markAllAsRead = useMutation(api.organizer.notifications.markAllAsRead);

  const handleMarkAsRead = async (batchId: Id<"notificationBatch">) => {
    await markAsRead({ batchId });
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  // Filter notifications based on selected filter
  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "all") return true;
    if (filter === "unread") return !notification.isRead;

    // Category filters
    const category = NOTIFICATION_CATEGORIES[filter as keyof typeof NOTIFICATION_CATEGORIES];
    if (category) {
      return (category.types as readonly string[]).includes(notification.type);
    }

    return true;
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {unreadCount !== undefined && unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
              : "You're all caught up"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount !== undefined && unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllAsRead}
            >
              <CheckIcon className="size-4 mr-1.5" />
              Mark all as read
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        {FILTER_OPTIONS.map((option) => (
          <Button
            key={option.value}
            variant={filter === option.value ? "default" : "secondary"}
            size="sm"
            onClick={() => setFilter(option.value)}
            className="rounded-full"
          >
            {option.label}
          </Button>
        ))}
      </div>

      {/* Notification List */}
      <div className="rounded-xl border bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="size-2 mt-1.5 rounded-full" />
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="py-12">
            <NotificationEmpty />
            {filter !== "all" && (
              <p className="text-center text-sm text-muted-foreground mt-2">
                Try changing your filter
              </p>
            )}
          </div>
        ) : (
          <div className="divide-y">
            {filteredNotifications.map((notification, index) => (
              <motion.div
                key={notification._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                <NotificationItem
                  notification={notification}
                  onRead={handleMarkAsRead}
                />
              </motion.div>
            ))}
          </div>
        )}

      </div>

      {/* Load More */}
      {!isLoading &&
        filteredNotifications.length > 0 &&
        (status === "CanLoadMore" || status === "LoadingMore") && (
          <div className="flex justify-center mt-6">
            <Button
              onClick={() => loadMore(20)}
              variant="outline"
              disabled={status === "LoadingMore"}
            >
              {status === "LoadingMore" ? "Loading..." : "Load More"}
            </Button>
          </div>
        )}
    </div>
  );
}
