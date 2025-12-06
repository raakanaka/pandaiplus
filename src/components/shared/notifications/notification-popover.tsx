import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { GearIcon } from "@phosphor-icons/react/dist/csr/Gear";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNotifications } from "@/hooks/use-notifications";
import { NotificationItem } from "./notification-item";
import { NotificationEmpty } from "./notification-empty";

interface NotificationPopoverProps {
  onClose?: () => void;
}

const MAX_PREVIEW_ITEMS = 5;

export function NotificationPopover({ onClose }: NotificationPopoverProps) {
  const {
    notifications,
    isLoading,
    unreadCount,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  // Only show first few in popover
  const previewNotifications = notifications.slice(0, MAX_PREVIEW_ITEMS);
  const hasMore = notifications.length > MAX_PREVIEW_ITEMS;

  return (
    <div className="flex flex-col w-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h3 className="font-semibold text-sm">Notifications</h3>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={handleMarkAllAsRead}
            >
              <CheckIcon className="size-3.5 mr-1" />
              Mark all read
            </Button>
          )}
          <Link
            to="/app/settings"
            search={{ tab: "notifications" }}
            onClick={onClose}
            className="inline-flex items-center justify-center size-7 rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <GearIcon className="size-4" />
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="max-h-[350px] overflow-y-auto overscroll-contain">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="size-2 mt-1.5 rounded-full" />
                <Skeleton className="size-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <NotificationEmpty />
        ) : (
          <div className="divide-y">
            {previewNotifications.map((notification) => (
              <NotificationItem
                key={notification._id}
                notification={notification}
                onRead={markAsRead}
                onClose={onClose}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer - See all link */}
      {(hasMore || notifications.length > 0) && !isLoading && (
        <div className="border-t p-2">
          <Link
            to="/app/notifications"
            onClick={onClose}
            className="block w-full text-center text-xs text-primary hover:underline py-1.5"
          >
            See all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
