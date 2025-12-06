import { Link } from "@tanstack/react-router";
import { UserIcon } from "@phosphor-icons/react/dist/csr/User";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { StopIcon } from "@phosphor-icons/react/dist/csr/Stop";
import { ClipboardTextIcon } from "@phosphor-icons/react/dist/csr/ClipboardText";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { GaugeIcon } from "@phosphor-icons/react/dist/csr/Gauge";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import type { Doc, Id } from "@convex/_generated/dataModel";
import { cn } from "@/lib/utils";
import {
  formatNotificationMessage,
  getRelativeTime,
  getNotificationIcon,
  getNotificationUrl,
} from "@/lib/notification-utils";

type NotificationBatch = Doc<"notificationBatch"> & {
  isRead: boolean;
  readAt?: number;
};

interface NotificationItemProps {
  notification: NotificationBatch;
  onRead: (batchId: Id<"notificationBatch">) => void;
  onClose?: () => void;
}

const iconMap = {
  user: UserIcon,
  check: CheckCircleIcon,
  warning: WarningIcon,
  play: PlayIcon,
  stop: StopIcon,
  clipboard: ClipboardTextIcon,
  users: UsersIcon,
  gauge: GaugeIcon,
  sparkle: SparkleIcon,
};

export function NotificationItem({
  notification,
  onRead,
  onClose,
}: NotificationItemProps) {
  const iconType = getNotificationIcon(notification.type);
  const Icon = iconMap[iconType];
  const message = formatNotificationMessage(notification);
  const timeAgo = getRelativeTime(notification.lastEventAt);
  const url = getNotificationUrl(notification);

  const handleClick = () => {
    if (!notification.isRead) {
      onRead(notification._id);
    }
    onClose?.();
  };

  const content = (
    <div
      className={cn(
        "flex items-start gap-3 py-3 px-3 hover:bg-muted/50 transition-colors cursor-pointer",
        !notification.isRead && "bg-primary/5"
      )}
      onClick={handleClick}
    >
     

      {/* Icon */}
      <div
        className={cn(
          "flex-shrink-0 size-8 rounded-full flex items-center justify-center relative",
          notification.type.includes("limit") || notification.type === "suspicious_activity"
            ? "bg-destructive/10 text-destructive"
            : "bg-muted text-muted-foreground border border-primary/10"
        )}
      >
        <Icon className="size-4" weight="duotone" />
         {/* Unread indicator */}
      <div className="mt-1.5 flex-shrink-0 absolute -top-0.5 -right-0.5">
        {!notification.isRead ? (
          <div className="size-2 rounded-full bg-primary" />
        ) : (
          <div className="size-2" />
        )}
      </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-sm leading-tight",
            !notification.isRead && "font-medium"
          )}
        >
          {message}
        </p>
        <p className="text-xs text-muted-foreground mt-1">{timeAgo}</p>
      </div>
    </div>
  );

  if (url) {
    return (
      <Link to={url} onClick={handleClick}>
        {content}
      </Link>
    );
  }

  return content;
}
