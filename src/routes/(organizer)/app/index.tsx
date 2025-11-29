import LayoutTransition from "@/components/layout/layout-transition";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { ChartConfig } from "@/components/ui/chart";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Bar, BarChart, XAxis } from "recharts";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { ClipboardTextIcon } from "@phosphor-icons/react/dist/csr/ClipboardText";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { ListChecksIcon } from "@phosphor-icons/react/dist/csr/ListChecks";
import { BooksIcon } from "@phosphor-icons/react/dist/csr/Books";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";

const chartConfig = {
  completions: {
    label: "Completions",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export const Route = createFileRoute("/(organizer)/app/")({
  component: () => (
    <LayoutTransition>
      <RouteComponent />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Dashboard | Evaly",
      },
      {
        name: "description",
        content:
          "Monitor your test performance and participant activity at a glance",
      },
    ],
  }),
});

function RouteComponent() {
  const navigate = useNavigate();

  // Fetch dashboard data from Convex
  const activeTests = useQuery(api.organizer.dashboard.getActiveTests);
  const pendingReviews = useQuery(api.organizer.dashboard.getPendingReviewCount);
  const todayCompletions = useQuery(api.organizer.dashboard.getTodayCompletions);
  const needsAttention = useQuery(api.organizer.dashboard.getNeedsAttention);
  const recentActivity = useQuery(api.organizer.dashboard.getRecentActivity);
  const chartData = useQuery(api.organizer.dashboard.getDashboardChartData, {
    timeRange: "7",
  });

  // Transform chart data for the bar chart
  const weeklyData = useMemo(() => {
    if (!chartData) return [];

    // Get last 7 days
    const last7Days = chartData.slice(-7);

    return last7Days.map((item) => ({
      day: new Date(item.date).toLocaleDateString("en-US", { weekday: "short" }),
      completions: item.attempts,
    }));
  }, [chartData]);

  const totalWeeklyCompletions = useMemo(() => {
    return weeklyData.reduce((sum, item) => sum + item.completions, 0);
  }, [weeklyData]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Here's what's happening with your tests today
        </p>
      </div>

      {/* Stats Overview - 3 cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        {/* Active Tests */}
        <div className="p-4 rounded-2xl border border-border/50 bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <PlayIcon className="size-5 text-emerald-600" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Active Tests</span>
          </div>
          {activeTests === undefined ? (
            <Skeleton className="h-9 w-12" />
          ) : (
            <div className="text-3xl font-semibold tracking-tight tabular-nums">
              {activeTests.length}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">Running right now</p>
        </div>

        {/* Pending Reviews */}
        <div className="p-4 rounded-2xl border border-border/50 bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <ClipboardTextIcon className="size-5 text-amber-600" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Pending Reviews</span>
          </div>
          {pendingReviews === undefined ? (
            <Skeleton className="h-9 w-12" />
          ) : (
            <div className="text-3xl font-semibold tracking-tight tabular-nums">
              {pendingReviews.total}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">Need grading</p>
        </div>

        {/* Today's Completions */}
        <div className="p-4 rounded-2xl border border-border/50 bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <CheckCircleIcon className="size-5 text-primary" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Today's Completions</span>
          </div>
          {todayCompletions === undefined ? (
            <Skeleton className="h-9 w-12" />
          ) : (
            <div className="text-3xl font-semibold tracking-tight tabular-nums">
              {todayCompletions.count}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">Submissions today</p>
        </div>
      </div>

      {/* Needs Attention Section */}
      <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-red-500/10 flex items-center justify-center">
              <WarningCircleIcon className="size-4 text-red-600" weight="fill" />
            </div>
            <div>
              <h3 className="text-sm font-medium">Needs Attention</h3>
              <p className="text-xs text-muted-foreground">
                Items requiring your action
              </p>
            </div>
          </div>
        </div>
        <div className="p-4">
          {needsAttention === undefined ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          ) : needsAttention.length === 0 ? (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
              <div className="size-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <CheckCircleIcon className="size-4 text-emerald-600" weight="fill" />
              </div>
              <div>
                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  All clear!
                </p>
                <p className="text-xs text-muted-foreground">
                  No items need your attention right now
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {needsAttention.map((item, index) => (
                <button
                  key={index}
                  onClick={() => {
                    if (item.type === "pending_review") {
                      navigate({
                        to: "/app/tests/$testId/review",
                        params: { testId: item.testId },
                      });
                    } else {
                      navigate({
                        to: "/app/tests/$testId/monitor",
                        params: { testId: item.testId },
                      });
                    }
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors text-left group"
                >
                  <div
                    className={`size-8 rounded-lg flex items-center justify-center ${
                      item.priority === "high"
                        ? "bg-red-500/10"
                        : "bg-amber-500/10"
                    }`}
                  >
                    {item.type === "pending_review" ? (
                      <ClipboardTextIcon
                        className={`size-4 ${
                          item.priority === "high" ? "text-red-600" : "text-amber-600"
                        }`}
                        weight="fill"
                      />
                    ) : (
                      <ClockIcon
                        className={`size-4 ${
                          item.priority === "high" ? "text-red-600" : "text-amber-600"
                        }`}
                        weight="fill"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.testName}</p>
                    <p className="text-xs text-muted-foreground">{item.message}</p>
                  </div>
                  <ArrowRightIcon className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Activity Feed + Quick Actions */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-[1fr_300px]">
        {/* Recent Activity Feed */}
        <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
          <div className="p-4 border-b border-border/50">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-violet-500/10 flex items-center justify-center">
                <SparkleIcon className="size-4 text-violet-600" weight="fill" />
              </div>
              <div>
                <h3 className="text-sm font-medium">Recent Activity</h3>
                <p className="text-xs text-muted-foreground">
                  Latest completions in the last 24 hours
                </p>
              </div>
            </div>
          </div>
          <div className="p-4 min-h-[280px]">
            {recentActivity === undefined ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="size-8 rounded-full" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentActivity.length === 0 ? (
              <Empty className="border-0 py-8">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <SparkleIcon />
                  </EmptyMedia>
                  <EmptyTitle className="text-sm">No recent activity</EmptyTitle>
                  <EmptyDescription className="text-xs">
                    Completions will appear here as they happen
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <div className="space-y-1">
                {recentActivity.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors"
                  >
                    <Avatar className="size-8">
                      <AvatarImage src={activity.participantImage} />
                      <AvatarFallback className="text-xs bg-muted">
                        {activity.participantName?.slice(0, 2).toUpperCase() || "??"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">
                        <span className="font-medium">{activity.participantName}</span>
                        <span className="text-muted-foreground"> completed </span>
                        <span className="font-medium">{activity.testName}</span>
                        {activity.score !== undefined && (
                          <span className="text-muted-foreground">
                            {" "}with{" "}
                            <span className={`font-medium ${
                              activity.score >= 70 ? "text-emerald-600" :
                              activity.score >= 50 ? "text-amber-600" : "text-red-600"
                            }`}>
                              {activity.score}%
                            </span>
                          </span>
                        )}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {activity.timeAgo}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
          <div className="p-4 border-b border-border/50">
            <h3 className="text-sm font-medium">Quick Actions</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Common tasks at your fingertips
            </p>
          </div>
          <div className="p-4 space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start gap-3 h-11 rounded-xl"
              onClick={() => navigate({ to: "/app/tests" })}
            >
              <div className="size-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <PlusIcon className="size-4 text-primary" weight="bold" />
              </div>
              <span className="text-sm">Create New Test</span>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-3 h-11 rounded-xl"
              onClick={() => navigate({ to: "/app/tests" })}
            >
              <div className="size-7 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <ListChecksIcon className="size-4 text-emerald-600" weight="fill" />
              </div>
              <span className="text-sm">View All Tests</span>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-3 h-11 rounded-xl"
              onClick={() => navigate({ to: "/app/questions" })}
            >
              <div className="size-7 rounded-lg bg-violet-500/10 flex items-center justify-center">
                <BooksIcon className="size-4 text-violet-600" weight="fill" />
              </div>
              <span className="text-sm">Question Library</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
