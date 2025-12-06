import { BellSlashIcon } from "@phosphor-icons/react/dist/csr/BellSlash";

export function NotificationEmpty() {
  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <div className="size-12 rounded-full bg-muted flex items-center justify-center mb-3">
        <BellSlashIcon className="size-6 text-muted-foreground" weight="duotone" />
      </div>
      <p className="text-sm font-medium text-foreground">No notifications</p>
      <p className="text-xs text-muted-foreground mt-1">
        You're all caught up!
      </p>
    </div>
  );
}
