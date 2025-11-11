import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { ChartLineIcon } from "@phosphor-icons/react/dist/csr/ChartLine";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { formatDistanceToNow, format } from "date-fns";
import { useCountdown } from "@/hooks/use-countdown";
import { cn } from "@/lib/utils";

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
  // Determine which timestamp to use for tooltip
  const relevantTimestamp =
    status === "scheduled"
      ? scheduledStartAt
      : status === "active"
        ? scheduledEndAt
        : status === "finished"
          ? finishedAt
          : undefined;

  // Check if timestamp is within 1 hour (only use countdown for close events)
  const now = Date.now();
  const oneHour = 60 * 60 * 1000; // 1 hour in milliseconds
  const isWithinOneHour =
    relevantTimestamp && Math.abs(relevantTimestamp - now) <= oneHour;

  // Only use countdown hook when within 1 hour
  const { timeLeft } = useCountdown(isWithinOneHour ? relevantTimestamp : undefined);

  // Format tooltip text
  const getTooltipText = () => {
    if (!relevantTimestamp) return null;

    if (isWithinOneHour && timeLeft) {
      // Show live countdown for events within 1 hour
      if (status === "scheduled") {
        return `Starts in ${timeLeft}`;
      } else if (status === "active") {
        return `Ends in ${timeLeft}`;
      } else if (status === "finished") {
        return `Ended ${timeLeft} ago`;
      }
    } else {
      // Show static relative time for events beyond 1 hour
      return formatDistanceToNow(relevantTimestamp, { addSuffix: true });
    }
  };

  const tooltipText = getTooltipText();

  const getStatusConfig = () => {
    switch (status) {
      case "draft":
        return {
          icon: FileTextIcon,
          label: "Draft",
          variant: "secondary" as const,
          className: "bg-muted text-muted-foreground",
        };
      case "scheduled":
        return {
          icon: CalendarIcon,
          label: scheduledStartAt
            ? `Scheduled for ${format(new Date(scheduledStartAt), "MMM d, yyyy 'at' h:mm a")}`
            : "Scheduled",
          variant: "secondary" as const,
          className: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
        };
      case "active":
        return {
          icon: ChartLineIcon,
          label: scheduledEndAt
            ? `Live • Ends ${formatDistanceToNow(scheduledEndAt, { addSuffix: true })}`
            : "Live • Manual end",
          variant: "default" as const,
          className: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
        };
      case "finished":
        return {
          icon: CheckCircleIcon,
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

  const badge = (
    <Badge variant={config.variant} className={cn(config.className, "select-none")}>
      <Icon className="size-3 mr-1" />
      {config.label}
    </Badge>
  );

  // Only show tooltip if we have relevant timestamp
  if (!tooltipText) {
    return badge;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{badge}</TooltipTrigger>
        <TooltipContent>
          <p className="text-sm capitalize">{tooltipText}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
