import { Badge } from "@/components/ui/badge";
import { Calendar, Activity, CheckCircle2, FileEdit } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

type TestStatus = "draft" | "scheduled" | "active" | "finished";

interface TestStatusBadgeProps {
  status: TestStatus;
  scheduledStartAt?: number;
  scheduledEndAt?: number;
  finishedAt?: number;
}

export function TestStatusBadge({
  status,
  scheduledStartAt,
  scheduledEndAt,
  finishedAt,
}: TestStatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case "draft":
        return {
          icon: FileEdit,
          label: "Draft",
          variant: "secondary" as const,
          className: "bg-muted text-muted-foreground",
        };
      case "scheduled":
        return {
          icon: Calendar,
          label: scheduledStartAt
            ? `Scheduled for ${new Date(scheduledStartAt).toLocaleString()}`
            : "Scheduled",
          variant: "secondary" as const,
          className: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
        };
      case "active":
        return {
          icon: Activity,
          label: scheduledEndAt
            ? `Live • Ends ${formatDistanceToNow(scheduledEndAt, { addSuffix: true })}`
            : "Live • Manual end",
          variant: "default" as const,
          className: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
        };
      case "finished":
        return {
          icon: CheckCircle2,
          label: finishedAt
            ? `Ended ${formatDistanceToNow(finishedAt, { addSuffix: true })}`
            : "Ended",
          variant: "secondary" as const,
          className: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className={config.className}>
      <Icon className="size-3 mr-1" />
      {config.label}
    </Badge>
  );
}
