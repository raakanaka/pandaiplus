import { Outlet, useParams, useNavigate, useLocation } from "@tanstack/react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { GearIcon } from "@phosphor-icons/react/dist/csr/Gear";
import { PulseIcon } from "@phosphor-icons/react/dist/csr/Pulse";
import { FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import type { Icon } from "@phosphor-icons/react";
import { ListChecksIcon } from "@phosphor-icons/react/dist/csr/ListChecks";
import { ShareNetworkIcon } from "@phosphor-icons/react/dist/csr/ShareNetwork";
import { StopCircleIcon } from "@phosphor-icons/react/dist/csr/StopCircle";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { CopyIcon } from "@phosphor-icons/react/dist/csr/Copy";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { DownloadIcon } from "@phosphor-icons/react/dist/csr/Download";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { cn, getErrorMessage } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useQuery } from "convex-helpers/react/cache";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardNotFound } from "../dashboard-not-found";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import { TestStatusBadge } from "./test-status-badge";
import { useMutation as useConvexMutationRaw } from "convex/react";
import { useMutation } from "@tanstack/react-query";
import { useConvexMutation } from "@convex-dev/react-query";
import { toast } from "sonner";
import { EditTitleDialog } from "./edit-title-dialog";
import { RocketLaunchIcon } from "@phosphor-icons/react/dist/ssr";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

type NavItem = {
  path: string;
  label: string;
  icon: Icon;
  to: string;
};

export default function TestDetailsLayout() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const navigate = useNavigate();
  const location = useLocation();
  const { handleError } = useConvexErrorHandler();
  const [isStopping, setIsStopping] = useState(false);
  const [stopReason, setStopReason] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // Generate test link
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "https://evaly.io";
  const testLink = `${baseUrl}/s/${testId}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(testLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(testId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Mutations
  const stopTest = useConvexMutationRaw(api.organizer.test.stopTest);

  const { mutate: duplicateTest, isPending: isDuplicating } = useMutation({
    mutationFn: useConvexMutation(api.organizer.test.duplicateTest),
    onSuccess: (newTestId) => {
      toast.success("Test duplicated successfully");
      navigate({ to: `/app/tests/${newTestId}/questions` });
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const { mutate: deleteTest, isPending: isDeleting } = useMutation({
    mutationFn: useConvexMutation(api.organizer.test.deleteTest),
    onSuccess: () => {
      toast.success("Test deleted successfully");
      setDeleteDialogOpen(false);
      navigate({ to: "/app/tests" });
    },
    onError: (error) => {
      handleError(error);
    },
  });

  // Fetch test data
  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  // Fetch results for export
  const results = useQuery(api.organizer.testResult.getResultsWithScores, {
    testId: testId as Id<"test">,
  });

  // Check test status
  const now = Date.now();
  const isPublished = test?.isPublished ?? false;
  const finishedAt = test?.finishedAt;
  const scheduledStartAt = test?.scheduledStartAt;
  const scheduledEndAt = test?.scheduledEndAt;

  // Determine current state
  // Check finishedAt first - if test is finished, it's finished regardless of isPublished
  const isFinished = !!finishedAt;
  // Test is also finished if scheduledEndAt has passed (automatic end)
  const isScheduleEnded = !isFinished && !!scheduledEndAt && scheduledEndAt < now;
  const isScheduledFuture = !isFinished && !isScheduleEnded && isPublished && scheduledStartAt && scheduledStartAt > now;
  const isTestActive = !isFinished && !isScheduleEnded && isPublished && scheduledStartAt && scheduledStartAt <= now;
  const isDraft = !isFinished && !isScheduleEnded && !isPublished;

  const canShare = isPublished && !isFinished && !isScheduleEnded;

  const handleStopTest = async () => {
    if (!test?._id) return;

    setIsStopping(true);
    try {
      await stopTest({
        testId: test._id,
        reason: stopReason.trim() || undefined
      });
      toast.success(isTestActive ? "Test stopped successfully" : "Schedule cancelled");
      setStopReason(""); // Clear the reason after successful stop
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to stop test");
      toast.error(errorMessage);
      console.error("Error stopping test:", error);
    } finally {
      setIsStopping(false);
    }
  };

  // Export results to CSV
  const handleExportCSV = () => {
    if (!results || results.length === 0) {
      toast.error("No results to export");
      return;
    }

    const formatTime = (ms: number) => {
      const minutes = Math.floor(ms / 60000);
      const hours = Math.floor(minutes / 60);
      if (hours > 0) return `${hours}h ${minutes % 60}m`;
      return `${minutes}m`;
    };

    const calculateTotalTime = (attempts: { startedAt?: number; finishedAt?: number }[]) => {
      return attempts.reduce((total, attempt) => {
        if (attempt.startedAt && attempt.finishedAt) {
          return total + (attempt.finishedAt - attempt.startedAt);
        }
        return total;
      }, 0);
    };

    const headers = ["Name", "Email", "Score", "Percentage", "Status", "Time Taken"];
    const rows = results.map((p) => [
      p.participantName || "Unknown",
      p.participantEmail || "",
      `${p.totalScore}/${p.maxPossibleScore}`,
      `${p.percentage}%`,
      p.isCompleted ? "Completed" : "In Progress",
      formatTime(calculateTotalTime(p.attempts)),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `${test?.title || "test"}-results-${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Results exported successfully");
  };

  const navItems: NavItem[] = useMemo(() => [
    {
      path: "/questions",
      label: "Questions",
      icon: ListChecksIcon,
      to: "/app/tests/$testId/questions"
    },
    {
      path: "/settings",
      label: "Settings",
      icon: GearIcon,
      to: "/app/tests/$testId/settings"
    },
    {
      path: "/share",
      label: "Share",
      icon: ShareNetworkIcon,
      to: "/app/tests/$testId/share"
    },
    {
      path: "/monitor",
      label: "Monitor",
      icon: PulseIcon,
      to: "/app/tests/$testId/monitor"
    },
    {
      path: "/review",
      label: "Review",
      icon: FileTextIcon,
      to: "/app/tests/$testId/review"
    },
    {
      path: "/results",
      label: "Results",
      icon: ChartBarIcon,
      to: "/app/tests/$testId/results"
    }
  ], []);

  // Filter nav items based on test state
  const filteredNavItems = useMemo(() => {
    return navItems.filter(item => {
      // Hide Results section items in Draft (no participants yet)
      if (isDraft && ["/monitor", "/review", "/results"].includes(item.path)) {
        return false;
      }
      // Hide Share when Finished (test is over)
      if ((isFinished || isScheduleEnded) && item.path === "/share") {
        return false;
      }
      return true;
    });
  }, [navItems, isDraft, isFinished, isScheduleEnded]);

  const isActive = (path: string) => location.pathname.includes(path);

  // Loading state
  if (test === undefined) {
    return (
      <div className="w-full max-w-5xl mx-auto">
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <Skeleton className="h-7 w-48 mb-2" />
              <Skeleton className="h-5 w-24" />
            </div>
            <Skeleton className="h-8 w-24 hidden md:block" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
          <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  // Test not found or deleted
  if (test === null) {
    return <DashboardNotFound />
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Header with Title, Nav, and Actions */}
      <div className="flex flex-col gap-4 mb-6">
        {/* Title Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center group">
            <h1 className="text-lg md:text-xl font-medium tracking-tight">
              {test.title || "Untitled Test"}
            </h1>
            <EditTitleDialog testId={test._id} />
          </div>

          {/* Status & Action Buttons - Desktop */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <TestStatusBadge
              status={
                isDraft ? "draft" :
                  isScheduledFuture ? "scheduled" :
                    isTestActive ? "active" :
                      (isFinished || isScheduleEnded) ? "finished" : "draft"
              }
              scheduledStartAt={scheduledStartAt}
              scheduledEndAt={scheduledEndAt}
              finishedAt={finishedAt ?? (isScheduleEnded ? scheduledEndAt : undefined)}
            />
            {isDraft && (
              <Link to="/app/tests/$testId/publish" params={{ testId }}>
                <Button size="sm">
                  <RocketLaunchIcon className="size-3.5" weight="bold" />
                  Publish
                </Button>
              </Link>
            )}

            {isScheduledFuture && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" disabled={isStopping}>
                    <StopCircleIcon className="size-3.5" />
                    Cancel
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel Scheduled Test?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will cancel the scheduled test. The test will return to draft mode and will not start at the scheduled time.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="py-4">
                    <Label htmlFor="cancel-reason" className="text-sm font-medium">
                      Reason (Optional)
                    </Label>
                    <Textarea
                      id="cancel-reason"
                      placeholder="Why are you cancelling this test?"
                      value={stopReason}
                      onChange={(e) => setStopReason(e.target.value)}
                      className="mt-2"
                      rows={3}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      This helps track why tests are cancelled
                    </p>
                  </div>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setStopReason("")}>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleStopTest}
                      className={cn(buttonVariants({ variant: "destructive" }))}
                    >
                      {isStopping ? "Cancelling..." : "Yes, Cancel Schedule"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {isTestActive && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" disabled={isStopping}>
                    Stop Test
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Stop Active Test?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will immediately stop the test and prevent any new participants from joining. Participants currently taking the test will be able to finish their attempt.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="py-4">
                    <Label htmlFor="stop-reason" className="text-sm font-medium">
                      Reason (Optional)
                    </Label>
                    <Textarea
                      id="stop-reason"
                      placeholder="Why are you stopping this test?"
                      value={stopReason}
                      onChange={(e) => setStopReason(e.target.value)}
                      className="mt-2"
                      rows={3}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      This helps track why tests are stopped
                    </p>
                  </div>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setStopReason("")}>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleStopTest}
                      className={cn(buttonVariants({ variant: "destructive" }))}
                    >
                      {isStopping ? "Stopping..." : "Yes, Stop Test"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {canShare && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm">
                    <ShareNetworkIcon className="size-3.5" />
                    Share
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium">Share Test</h4>
                      <p className="text-xs text-muted-foreground">
                        Copy the link or test ID to share with participants
                      </p>
                    </div>

                    {/* Test Link */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">Test Link</label>
                      <div className="flex gap-2">
                        <Input
                          value={testLink}
                          readOnly
                          className="flex-1 h-8 text-xs font-mono"
                        />
                        <Button
                          size="icon-sm"
                          variant="outline"
                          onClick={handleCopyLink}
                        >
                          {copiedLink ? (
                            <CheckIcon className="size-3.5 text-emerald-500" />
                          ) : (
                            <CopyIcon className="size-3.5" />
                          )}
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="outline"
                          onClick={() => window.open(testLink, "_blank")}
                        >
                          <ArrowSquareOutIcon className="size-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Test ID */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">Test ID</label>
                      <div className="flex gap-2">
                        <code className="flex-1 h-8 px-3 flex items-center rounded-md bg-muted border font-mono text-xs">
                          {testId}
                        </code>
                        <Button
                          size="icon-sm"
                          variant="outline"
                          onClick={handleCopyId}
                        >
                          {copiedId ? (
                            <CheckIcon className="size-3.5 text-emerald-500" />
                          ) : (
                            <CopyIcon className="size-3.5" />
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Link to full share page */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full"
                      onClick={() => navigate({
                        to: "/app/tests/$testId/share",
                        params: { testId }
                      })}
                    >
                      More sharing options
                      <ArrowSquareOutIcon className="size-3.5 ml-1" />
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            )}

            {/* Actions Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-xs">
                  <DotsThreeIcon className="size-5" weight="bold" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => duplicateTest({ testId: test._id })}
                  disabled={isDuplicating}
                >
                  {isDuplicating ? (
                    <CircleNotchIcon className="size-4 mr-2 animate-spin" />
                  ) : (
                    <CopyIcon className="size-4 mr-2" />
                  )}
                  {isDuplicating ? "Duplicating..." : "Duplicate"}
                </DropdownMenuItem>

                {!isDraft && (
                  <DropdownMenuItem
                    onClick={handleExportCSV}
                    disabled={!results || results.length === 0}
                  >
                    <DownloadIcon className="size-4 mr-2" />
                    Export Results
                  </DropdownMenuItem>
                )}

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={() => setDeleteDialogOpen(true)}
                  className="text-destructive focus:text-destructive"
                  disabled={isDuplicating}
                >
                  <TrashIcon className="size-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete Test</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to delete this test? This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="secondary" disabled={isDeleting}>Cancel</Button>
                  </DialogClose>
                  <Button
                    variant="destructive"
                    onClick={() => deleteTest({ testId: test._id })}
                    disabled={isDeleting}
                  >
                    {isDeleting ? (
                      <>
                        <CircleNotchIcon className="size-4 mr-2 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      "Delete"
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex items-center gap-1 border-b">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate({ to: item.to, params: { testId } })}
                className={cn(
                  "relative flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-4" weight={active ? "duotone" : "regular"} />
                <span className="hidden sm:inline">{item.label}</span>
                {active && (
                  <motion.div
                    layoutId="test-details-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <main className="pb-24 md:pb-10">
        <Outlet />
      </main>

      {/* Mobile Bottom Action Bar */}
      {(isDraft || isScheduledFuture || isTestActive || canShare) && (
        <div className="fixed bottom-0 left-0 right-0 md:hidden bg-background border-t p-4 flex gap-2 z-50">
          {isDraft && (
            <Link
              to="/app/tests/$testId/publish"
              params={{ testId }}
              className="flex-1"
            >
              <Button className="w-full">
                <RocketLaunchIcon className="size-4" weight="bold" />
                Review & Publish
              </Button>
            </Link>
          )}

          {isScheduledFuture && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={isStopping}
                  className="flex-1"
                >
                  <StopCircleIcon className="size-4" />
                  Cancel Schedule
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel Scheduled Test?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will cancel the scheduled test. The test will return to draft mode.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="py-4">
                  <Label htmlFor="cancel-reason-mobile" className="text-sm font-medium">
                    Reason (Optional)
                  </Label>
                  <Textarea
                    id="cancel-reason-mobile"
                    placeholder="Why are you cancelling this test?"
                    value={stopReason}
                    onChange={(e) => setStopReason(e.target.value)}
                    className="mt-2"
                    rows={3}
                  />
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setStopReason("")}>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleStopTest}
                    className={cn(buttonVariants({ variant: "destructive" }))}
                  >
                    {isStopping ? "Cancelling..." : "Yes, Cancel"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {isTestActive && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={isStopping}
                  className="flex-1"
                >
                  Stop Test
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Stop Active Test?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will immediately stop the test. Current participants can finish.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="py-4">
                  <Label htmlFor="stop-reason-mobile" className="text-sm font-medium">
                    Reason (Optional)
                  </Label>
                  <Textarea
                    id="stop-reason-mobile"
                    placeholder="Why are you stopping this test?"
                    value={stopReason}
                    onChange={(e) => setStopReason(e.target.value)}
                    className="mt-2"
                    rows={3}
                  />
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setStopReason("")}>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleStopTest}
                    className={cn(buttonVariants({ variant: "destructive" }))}
                  >
                    {isStopping ? "Stopping..." : "Yes, Stop"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {canShare && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="secondary" className="flex-1">
                  <ShareNetworkIcon className="size-4" />
                  Share
                </Button>
              </PopoverTrigger>
              <PopoverContent align="center" className="w-80">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Share Test</h4>
                    <p className="text-xs text-muted-foreground">
                      Copy the link or test ID to share with participants
                    </p>
                  </div>

                  {/* Test Link */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Test Link</label>
                    <div className="flex gap-2">
                      <Input
                        value={testLink}
                        readOnly
                        className="flex-1 h-8 text-xs font-mono"
                      />
                      <Button
                        size="icon-sm"
                        variant="outline"
                        onClick={handleCopyLink}
                      >
                        {copiedLink ? (
                          <CheckIcon className="size-3.5 text-emerald-500" />
                        ) : (
                          <CopyIcon className="size-3.5" />
                        )}
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="outline"
                        onClick={() => window.open(testLink, "_blank")}
                      >
                        <ArrowSquareOutIcon className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Test ID */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Test ID</label>
                    <div className="flex gap-2">
                      <code className="flex-1 h-8 px-3 flex items-center rounded-md bg-muted border font-mono text-xs">
                        {testId}
                      </code>
                      <Button
                        size="icon-sm"
                        variant="outline"
                        onClick={handleCopyId}
                      >
                        {copiedId ? (
                          <CheckIcon className="size-3.5 text-emerald-500" />
                        ) : (
                          <CopyIcon className="size-3.5" />
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Link to full share page */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    onClick={() => navigate({
                      to: "/app/tests/$testId/share",
                      params: { testId }
                    })}
                  >
                    More sharing options
                    <ArrowSquareOutIcon className="size-3.5 ml-1" />
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
      )}
    </div>
  );
}
