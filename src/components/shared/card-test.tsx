import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import type { DataModel } from "@convex/_generated/dataModel";
import { Link, useNavigate } from "@tanstack/react-router";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { useCountdown } from "@/hooks/use-countdown";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { CircleIcon } from "@phosphor-icons/react/dist/csr/Circle";
import { UserCircleIcon } from "@phosphor-icons/react/dist/csr/UserCircle";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { QuestionIcon } from "@phosphor-icons/react/dist/csr/Question";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { TimerIcon } from "@phosphor-icons/react/dist/csr/Timer";
import { CopyIcon } from "@phosphor-icons/react/dist/csr/Copy";
import { ShareNetworkIcon } from "@phosphor-icons/react/dist/csr/ShareNetwork";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import { EyeIcon } from "@phosphor-icons/react/dist/csr/Eye";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { getErrorMessage } from "@/lib/utils";

dayjs.extend(relativeTime);
import DialogDeleteTest from "./dialog-delete-test";

type TestWithStats = DataModel["test"]["document"] & {
  stats?: {
    questionCount: number;
    attemptCount: number;
    sectionCount: number;
    totalDuration?: number;
  };
};

const CardTest = ({ data }: { data: TestWithStats }) => {
  const navigate = useNavigate();
  const duplicateTest = useMutation(api.organizer.test.duplicateTest);

  const now = Date.now();
  const scheduledStart = data.scheduledStartAt;
  const scheduledEnd = data.scheduledEndAt;
  const finished = data.finishedAt;

  const status = (() => {
    // Test is finished
    if (finished || (scheduledEnd && now > scheduledEnd)) return "finished";

    // Test is scheduled for the future
    if (data.isPublished && scheduledStart && scheduledStart > now) return "scheduled";

    // Test is published and active (either no schedule or schedule has started)
    if (data.isPublished && (!scheduledStart || scheduledStart <= now)) return "active";

    return "draft";
  })();

  const countdownTarget = (() => {
    if (status === "scheduled" && scheduledStart) return scheduledStart;
    if (status === "active" && scheduledEnd && now < scheduledEnd) return scheduledEnd;
    return undefined;
  })();

  const { timeLeft } = useCountdown(countdownTarget);

  const redirectLink = (status === "active" || status === "finished")
    ? `/app/tests/${data._id}/monitor`
    : `/app/tests/${data._id}/questions`;

  // Quick action handlers
  const handleDuplicate = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const newTestId = await duplicateTest({ testId: data._id });
      toast.success("Test duplicated successfully");
      navigate({ to: `/app/tests/${newTestId}/questions` });
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to duplicate test");
      toast.error(errorMessage);
    }
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!data.isPublished) {
      toast.error("Test must be published to share");
      return;
    }

    const testUrl = `${window.location.origin}/test/${data._id}`;

    try {
      await navigator.clipboard.writeText(testUrl);
      toast.success("Test link copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  const handleViewResults = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    navigate({ to: `/app/tests/${data._id}/results` });
  };

  const handlePreview = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Navigate to the test page (same as clicking the card)
    navigate({ to: redirectLink });
  };

  return (
    <TooltipProvider>
      <Tooltip delayDuration={300}>
        <TooltipTrigger asChild>
          <Link
            to={redirectLink}
            className="bg-card w-full active:opacity-80 flex flex-col gap-2 p-4 hover:opacity-70 transition-opacity"
          >
            {/* Header Row */}
            <div className="flex justify-between items-start">
              <h3 className="font-normal">{data.title || "Untitled Test"}</h3>

              <Badge
                variant={
                  status === "draft"
                    ? "outline"
                    : status === "scheduled"
                      ? "secondary"
                      : status === "active"
                        ? "ghost"
                        : "success"
                }
                className={status === "active" ? "text-muted-foreground" : ""}
              >
                {status === "active" ? (
                  <CircleIcon className="fill-success-foreground stroke-success-foreground size-3" />
                ) : status === "scheduled" ? (
                  <ClockIcon className="size-3" />
                ) : status === "finished" ? (
                  <CheckIcon className="size-3" />
                ) : null}
                {status === "scheduled" ? "Scheduled" : status.charAt(0).toUpperCase() + status.slice(1)}
              </Badge>
            </div>

            {/* Bottom Row: Access Type, Countdown, and Actions */}
            <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <UserCircleIcon size={14} />
                <span>{data.access === "public" ? "Public" : "Private"}</span>
              </div>

              {/* Countdown text */}
              {status === "scheduled" && timeLeft && (
                <div className="flex items-center gap-1">
                  Starts in {timeLeft}
                </div>
              )}

              {status === "active" && timeLeft && (
                <div className="flex items-center gap-1">
                  Ends in {timeLeft}
                </div>
              )}

              {data.heldAt && (
                <div className="flex items-center gap-1">
                  Held on {dayjs(data.heldAt).format("DD MMM YYYY")}
                </div>
              )}

              <div className="ml-auto flex space-x-1">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                    >
                      <DotsThreeIcon />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleDuplicate}>
                      <CopyIcon className="size-4 mr-2" />
                      Duplicate
                    </DropdownMenuItem>

                    {data.isPublished && (
                      <DropdownMenuItem onClick={handleShare}>
                        <ShareNetworkIcon className="size-4 mr-2" />
                        CopyIcon test link
                      </DropdownMenuItem>
                    )}

                    {(status === "active" || status === "finished") && (
                      <DropdownMenuItem onClick={handleViewResults}>
                        <ChartBarIcon className="size-4 mr-2" />
                        View results
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuItem onClick={handlePreview}>
                      <EyeIcon className="size-4 mr-2" />
                      Preview
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Separator orientation="vertical" />
                <DialogDeleteTest testId={data._id} />
              </div>
            </div>
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs">
          <div className="space-y-2">
            {/* Description */}
            {data.description && (
              <p className="text-sm">{data.description}</p>
            )}

            {/* Stats */}
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2">
                <QuestionIcon className="size-3" />
                <span>{data.stats?.questionCount || 0} question{data.stats?.questionCount !== 1 ? 's' : ''}</span>
              </div>
              <div className="flex items-center gap-2">
                <UsersIcon className="size-3" />
                <span>{data.stats?.attemptCount || 0} attempt{data.stats?.attemptCount !== 1 ? 's' : ''}</span>
              </div>
              <div className="flex items-center gap-2">
                <TimerIcon className="size-3" />
                <span>
                  {data.stats?.totalDuration
                    ? `${data.stats.totalDuration} min`
                    : "No time limit"}
                </span>
              </div>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default CardTest;
