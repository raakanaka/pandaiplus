import { Outlet, useParams, useNavigate, useLocation } from "@tanstack/react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { GearIcon } from "@phosphor-icons/react/dist/csr/Gear";
import { ShieldIcon } from "@phosphor-icons/react/dist/csr/Shield";
import { ChartLineIcon } from "@phosphor-icons/react/dist/csr/ChartLine";
import { FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import type { Icon } from "@phosphor-icons/react";
import { TreeIcon } from "@phosphor-icons/react/dist/csr/Tree";
import { ShareNetworkIcon } from "@phosphor-icons/react/dist/csr/ShareNetwork";
import { StopCircleIcon } from "@phosphor-icons/react/dist/csr/StopCircle";
import { useMemo, useState } from "react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import { TestStatusBadge } from "./test-status-badge";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { EditTitleDialog } from "./edit-title-dialog";
import { RocketLaunchIcon } from "@phosphor-icons/react/dist/ssr";

type NavItem = {
  path: string;
  label: string;
  icon: Icon;
  to: string;
};

type NavSection = {
  title: string;
  items: NavItem[];
};

export default function TestDetailsLayout() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const navigate = useNavigate();
  const location = useLocation();
  const [isStopping, setIsStopping] = useState(false);
  const [stopReason, setStopReason] = useState("");

  // Mutations
  const stopTest = useMutation(api.organizer.test.stopTest);

  // Fetch test data
  const test = useQuery(api.organizer.test.getTestById, {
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

  const navSections: NavSection[] = useMemo(() => [
    {
      title: "Build",
      items: [
        {
          path: "/questions",
          label: "Questions",
          icon: TreeIcon,
          to: "/app/tests/$testId/questions"
        },
        {
          path: "/settings",
          label: "Settings",
          icon: GearIcon,
          to: "/app/tests/$testId/settings"
        },
        {
          path: "/access",
          label: "Access",
          icon: ShieldIcon,
          to: "/app/tests/$testId/access"
        },
        {
          path: "/share",
          label: "Share",
          icon: ShareNetworkIcon,
          to: "/app/tests/$testId/share"
        }
      ]
    },
    {
      title: "Results",
      items: [
        {
          path: "/monitor",
          label: "Monitor",
          icon: ChartLineIcon,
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
      ]
    }
  ], []);

  const isActive = (path: string) => location.pathname.includes(path);

  // Loading state
  if (test === undefined) {
    return (
      <div className="w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6 md:mb-10">
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="flex flex-col md:flex-row gap-6 md:gap-10">
          <aside className="hidden md:flex flex-col gap-4 w-40">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </aside>
          <main className="flex-1">
            <Skeleton className="h-96 w-full" />
          </main>
        </div>
      </div>
    );
  }

  // Test not found or deleted
  if (test === null) {
    return <DashboardNotFound />
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6 md:mb-10">
        <div className="flex flex-col gap-2">
          <div className="flex items-center group">
            <h1 className="text-xl md:text-2xl font-medium tracking-tight">
              {test.title || "Untitled Test"}
            </h1>
            <EditTitleDialog testId={test._id} />
          </div>
          {/* Status Badge */}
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
        </div>

        {/* Action Buttons - Desktop only */}
        <div className="hidden md:flex gap-2">
          {/* Draft State - Show Review & Publish Button */}
          {isDraft && (
            <Link
              to="/app/tests/$testId/publish"
              params={{ testId }}
            >
              <Button>
                <RocketLaunchIcon className="size-4" weight="bold" />
                Review & Publish
              </Button>
            </Link>
          )}

          {/* Scheduled State - Show Cancel Schedule Only */}
          {isScheduledFuture && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={isStopping}
                >
                  <StopCircleIcon className="size-4" />
                  Cancel Schedule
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

          {/* Active State - Show Stop Test Button */}
          {isTestActive && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={isStopping}
                >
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

          {/* Share Button - Show for scheduled and active tests */}
          {canShare && (
            <Button
              variant="secondary"
              onClick={() => navigate({
                to: "/app/tests/$testId/share",
                params: { testId }
              })}
            >
              <ShareNetworkIcon className="size-4" />
              Share
            </Button>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden overflow-x-auto -mx-4 px-4 mb-6 scrollbar-hide">
        <div className="flex gap-1 min-w-max">
          {navSections.flatMap((section) =>
            section.items.map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.path}
                  variant={isActive(item.path) ? "secondary" : "ghost"}
                  size="sm"
                  className={cn("shrink-0", !isActive(item.path) && "text-muted-foreground")}
                  onClick={() => navigate({
                    to: item.to,
                    params: { testId }
                  })}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Button>
              );
            })
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 md:gap-10">
        {/* Sidebar - Hidden on mobile */}
        <aside className="hidden md:flex flex-col gap-4 w-40 sticky top-16 self-start">
          {navSections.map((section) => (
            <div key={section.title} className="flex flex-col">
              <div className="py-1.5 text-xs font-medium text-muted-foreground">
                {section.title}
              </div>
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    key={item.path}
                    variant={"ghost"}
                    className={cn("justify-start -ml-3 h-10 font-normal", isActive(item.path) ? "" : "text-muted-foreground")}
                    rounded={false}
                    onClick={() => navigate({
                      to: item.to,
                      params: { testId }
                    })}
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </Button>
                );
              })}
            </div>
          ))}
        </aside>

        {/* Main Content */}
        <main className="flex-1 pb-24 md:pb-20">
          <Outlet />
        </main>
      </div>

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
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => navigate({
                to: "/app/tests/$testId/share",
                params: { testId }
              })}
            >
              <ShareNetworkIcon className="size-4" />
              Share
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
