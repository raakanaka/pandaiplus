import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TableRow, TableCell } from "@/components/ui/table";
import type { DataModel } from "@convex/_generated/dataModel";
import { useNavigate } from "@tanstack/react-router";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { useCountdown } from "@/hooks/use-countdown";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { CopyIcon } from "@phosphor-icons/react/dist/csr/Copy";
import { ShareNetworkIcon } from "@phosphor-icons/react/dist/csr/ShareNetwork";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import { EyeIcon } from "@phosphor-icons/react/dist/csr/Eye";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { LockKeyIcon } from "@phosphor-icons/react/dist/csr/LockKey";
import { GlobeIcon } from "@phosphor-icons/react/dist/csr/Globe";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { PauseIcon } from "@phosphor-icons/react/dist/csr/Pause";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useState } from "react";
import { LightningIcon } from "@phosphor-icons/react/dist/ssr";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

dayjs.extend(relativeTime);

type TestWithStats = DataModel["test"]["document"] & {
  stats?: {
    questionCount: number;
    attemptCount: number;
    sectionCount: number;
    totalDuration?: number;
  };
};

const TableTest = ({ data }: { data: TestWithStats }) => {
  const { handleError } = useConvexErrorHandler();
  const navigate = useNavigate();
  const duplicateTest = useMutation(api.organizer.test.duplicateTest);
  const deleteTest = useMutation(api.organizer.test.deleteTest);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const now = Date.now();
  const scheduledStart = data.scheduledStartAt;
  const scheduledEnd = data.scheduledEndAt;
  const finished = data.finishedAt;

  const status = (() => {
    // Test is finished
    if (finished || (scheduledEnd && now > scheduledEnd)) return "finished";

    // Test is paused
    if (data.pausedAt && data.isPublished) return "paused";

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

  const redirectLink = (() => {
    switch (status) {
      case "draft":
        return `/app/tests/${data._id}/questions`;
      case "scheduled":
        return `/app/tests/${data._id}/monitor`;
      case "active":
        return `/app/tests/${data._id}/monitor`;
      case "paused":
        return `/app/tests/${data._id}/monitor`;
      case "finished":
        return `/app/tests/${data._id}/results`;
      default:
        return `/app/tests/${data._id}/questions`;
    }
  })();

  // Quick action handlers
  const handleDuplicate = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const newTestId = await duplicateTest({ testId: data._id });
      toast.success("Test duplicated successfully");
      navigate({ to: `/app/tests/${newTestId}/questions` });
    } catch (error) {
      handleError(error);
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

    navigate({ to: redirectLink });
  };

  const handleRowClick = () => {
    navigate({ to: redirectLink });
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      await deleteTest({ testId: data._id });
      toast.success("Test deleted successfully");
      setDeleteDialogOpen(false);
    } catch (error) {
      handleError(error);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteDialogOpen(true);
  };

  return (
    <TableRow
      className="cursor-pointer"
      onClick={handleRowClick}
    >
      {/* Title with status indicator */}
      <TableCell className="font-medium py-4 pl-6">
        <div className="flex items-center gap-2.5">
          <span className="truncate">{data.title || "Untitled Test"}</span>
        </div>
      </TableCell>

      {/* Status Badge */}
      <TableCell className="py-4">
        <Badge
          variant={
            status === "draft"
              ? "outline"
              : status === "scheduled"
                ? "secondary"
                : status === "active"
                  ? "outline"
                  : status === "paused"
                    ? "outline"
                    : "outline"
          }
          className={
            status === "active"
              ? "border-success text-success-foreground"
              : status === "paused"
                ? "border-amber-500 text-amber-500"
                : status === "finished"
                  ? "border-muted text-muted-foreground"
                  : ""
          }
        >
          {status === "active" && <LightningIcon className="fill-success-foreground stroke-success-foreground size-3" />}
          {status === "paused" && <PauseIcon className="size-3" weight="fill" />}
          {status === "scheduled" && <ClockIcon className="size-3" />}
          {status === "finished" && <CheckIcon className="size-3" />}
          {status === "scheduled" ? "Scheduled" : status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
      </TableCell>

      {/* Schedule/Time Info */}
      <TableCell className="py-4">
        {status === "scheduled" && timeLeft && (
          <div className="text-sm text-muted-foreground">
            Starts in {timeLeft}
          </div>
        )}
        {status === "active" && timeLeft && (
          <div className="text-sm text-success-foreground">
            Ends in {timeLeft}
          </div>
        )}
        {status === "paused" && (
          <div className="text-sm text-amber-500">
            Paused by organizer
          </div>
        )}
        {data.heldAt && status !== "paused" && (
          <div className="text-sm text-muted-foreground">
            {dayjs(data.heldAt).format("DD MMM YYYY")}
          </div>
        )}
        {!timeLeft && !data.heldAt && status === "draft" && (
          <div className="text-sm text-muted-foreground">-</div>
        )}
      </TableCell>

      {/* Access */}
      <TableCell className="py-4">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          {data.access === "public" ? (
            <>
              <GlobeIcon size={14} />
              <span>Public</span>
            </>
          ) : (
            <>
              <LockKeyIcon size={14} />
              <span>Private</span>
            </>
          )}
        </div>
      </TableCell>

      {/* Sections */}
      <TableCell className="text-center py-4">
        <span className="text-sm">{data.stats?.sectionCount || 0}</span>
      </TableCell>

      {/* Duration */}
      <TableCell className="text-center py-4">
        <span className="text-sm text-muted-foreground">
          {data.stats?.totalDuration ? `${data.stats.totalDuration} min` : "∞"}
        </span>
      </TableCell>

      {/* Actions */}
      <TableCell className="text-right py-4 pr-6">
        <div className="flex items-center justify-end">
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
                <DotsThreeIcon className="size-5" weight="bold"/>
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
                  Copy test link
                </DropdownMenuItem>
              )}

              {(status === "active" || status === "paused" || status === "finished") && (
                <DropdownMenuItem onClick={handleViewResults}>
                  <ChartBarIcon className="size-4 mr-2" />
                  View results
                </DropdownMenuItem>
              )}

              <DropdownMenuItem onClick={handlePreview}>
                <EyeIcon className="size-4 mr-2" />
                Preview
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={handleDeleteClick} className="text-destructive focus:text-destructive">
                <TrashIcon className="size-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Delete Confirmation Dialog */}
          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogContent
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
            >
              <DialogHeader>
                <DialogTitle>Delete Test</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete this test?
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">Cancel</Button>
                </DialogClose>
                <Button variant="destructive" onClick={handleDelete}>
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </TableCell>
    </TableRow>
  );
};

export default TableTest;
