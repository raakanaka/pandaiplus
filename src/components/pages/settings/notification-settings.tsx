import { useRef, useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { BellIcon } from "@phosphor-icons/react/dist/csr/Bell";
import { UserIcon } from "@phosphor-icons/react/dist/csr/User";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { GaugeIcon } from "@phosphor-icons/react/dist/csr/Gauge";
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_LABELS,
  TYPE_TO_PREFERENCE,
  type NotificationType,
} from "@convex/common/notificationTypes";

const categoryConfig = {
  participantActivity: {
    icon: UserIcon,
    bgColor: "bg-blue-500/10",
    textColor: "text-blue-600",
  },
  testLifecycle: {
    icon: ClockIcon,
    bgColor: "bg-emerald-500/10",
    textColor: "text-emerald-600",
  },
  organization: {
    icon: UsersIcon,
    bgColor: "bg-violet-500/10",
    textColor: "text-violet-600",
  },
  usageLimits: {
    icon: GaugeIcon,
    bgColor: "bg-amber-500/10",
    textColor: "text-amber-600",
  },
} as const;

export function NotificationSettings() {
  const preferences = useQuery(api.organizer.notifications.getPreferences);
  const updatePreferences = useMutation(api.organizer.notifications.updatePreferences);
  const isLoading = preferences === undefined;
  const [pendingToggle, setPendingToggle] = useState<string | null>(null);
  const pendingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleToggle = async (type: NotificationType, enabled: boolean) => {
    const prefField = TYPE_TO_PREFERENCE[type];
    setPendingToggle(prefField);

    if (pendingTimeoutRef.current) {
      clearTimeout(pendingTimeoutRef.current);
    }

    try {
      await updatePreferences({ [prefField]: enabled });
    } finally {
      pendingTimeoutRef.current = setTimeout(() => {
        setPendingToggle(null);
      }, 150);
    }
  };

  if (isLoading || !preferences) {
    return (
      <div className="max-w-4xl">
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="rounded-2xl border bg-card overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <BellIcon className="size-4 text-primary" weight="fill" />
            </div>
            <div>
              <h3 className="text-sm font-medium">Notification Preferences</h3>
              <p className="text-xs text-muted-foreground">
                Choose which notifications you want to receive
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-6">
          {Object.entries(NOTIFICATION_CATEGORIES).map(([key, category]) => {
            const config = categoryConfig[key as keyof typeof categoryConfig];
            const Icon = config.icon;

            return (
              <div key={key} className="space-y-3">
                {/* Category Header */}
                <div className="flex items-center gap-2">
                  <div className={`size-6 rounded-md ${config.bgColor} flex items-center justify-center`}>
                    <Icon className={`size-3 ${config.textColor}`} weight="fill" />
                  </div>
                  <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {category.label}
                  </h4>
                </div>

                {/* Toggles */}
                <div className="space-y-2 pl-8">
                  {category.types.map((type) => {
                    const prefField = TYPE_TO_PREFERENCE[type] as keyof typeof preferences;
                    const isEnabled = preferences[prefField] ?? true;

                    return (
                      <div
                        key={type}
                        className="flex items-center justify-between gap-4"
                      >
                        <span className="text-sm">
                          {NOTIFICATION_LABELS[type]}
                        </span>
                        <Switch
                          id={type}
                          checked={isEnabled}
                          onCheckedChange={(checked) => handleToggle(type, checked)}
                          disabled={pendingToggle === prefField}
                          className={pendingToggle === prefField ? "opacity-50" : ""}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
