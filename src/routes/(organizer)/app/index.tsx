import LayoutTransition from "@/components/layout/layout-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { ChartConfig } from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Line, LineChart, CartesianGrid, XAxis } from "recharts";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { TargetIcon } from "@phosphor-icons/react/dist/csr/Target";
import { TrophyIcon } from "@phosphor-icons/react/dist/csr/Trophy";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { TrendUpIcon } from "@phosphor-icons/react/dist/csr/TrendUp";
import { TrendDownIcon } from "@phosphor-icons/react/dist/csr/TrendDown";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import React, { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";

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

// Chart configuration
const CHART_CONFIG = {
  avgScore: {
    label: "Avg Score",
    color: "var(--chart-1)",
  },
  attempts: {
    label: "Attempts",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

function RouteComponent() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<"7" | "30" | "90" | "all">("30");
  const [activeChart, setActiveChart] =
    useState<keyof typeof CHART_CONFIG>("avgScore");
  const [testsView, setTestsView] = useState<"active" | "upcoming">("active");

  // Fetch dashboard data from Convex
  const stats = useQuery(api.organizer.dashboard.getDashboardStats, {
    timeRange,
  });
  const chartData = useQuery(api.organizer.dashboard.getDashboardChartData, {
    timeRange,
  });
  const activeTests = useQuery(api.organizer.dashboard.getActiveTests);
  const upcomingTests = useQuery(api.organizer.dashboard.getUpcomingTests);
  const recentTests = useQuery(api.organizer.dashboard.getRecentTests);

  // Calculate chart totals
  const chartTotals = React.useMemo(() => {
    if (!chartData || chartData.length === 0) {
      return { avgScore: 0, attempts: 0 };
    }

    return {
      avgScore: Math.round(
        chartData.reduce((acc, curr) => acc + curr.avgScore, 0) /
          chartData.length
      ),
      attempts: chartData.reduce((acc, curr) => acc + curr.attempts, 0),
    };
  }, [chartData]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor your test performance and participant activity at a glance
          </p>
        </div>
        <Select
          value={timeRange}
          onValueChange={(value) =>
            setTimeRange(value as "7" | "30" | "90" | "all")
          }
        >
          <SelectTrigger className="w-full sm:w-[160px] h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 3 months</SelectItem>
            <SelectItem value="all">All time</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Tests */}
        <div className="p-4 rounded-2xl border border-border/50 bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <TargetIcon className="size-5 text-primary" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Total Tests</span>
          </div>
          {stats === undefined ? (
            <>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-4 w-24" />
            </>
          ) : (
            <>
              <div className="text-3xl font-semibold tracking-tight tabular-nums">{stats.totalTests}</div>
              <div className="flex items-center gap-1.5 mt-2">
                {stats.trends.totalTests.direction === "up" ? (
                  <>
                    <div className="flex items-center gap-1 text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                      <TrendUpIcon className="size-3" weight="bold" />
                      <span className="text-xs font-medium">{stats.trends.totalTests.value}%</span>
                    </div>
                    <span className="text-xs text-muted-foreground">vs last period</span>
                  </>
                ) : stats.trends.totalTests.direction === "down" ? (
                  <>
                    <div className="flex items-center gap-1 text-red-600 bg-red-500/10 px-1.5 py-0.5 rounded-md">
                      <TrendDownIcon className="size-3" weight="bold" />
                      <span className="text-xs font-medium">{stats.trends.totalTests.value}%</span>
                    </div>
                    <span className="text-xs text-muted-foreground">vs last period</span>
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">No change vs last period</span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Active Tests */}
        <div className="p-4 rounded-2xl border border-border/50 bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <PlayIcon className="size-5 text-emerald-600" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Active Tests</span>
          </div>
          {stats === undefined ? (
            <>
              <Skeleton className="h-8 w-12 mb-2" />
              <Skeleton className="h-4 w-24" />
            </>
          ) : (
            <>
              <div className="text-3xl font-semibold tracking-tight tabular-nums">{stats.activeTests}</div>
              <div className="flex items-center gap-1.5 mt-2">
                {stats.trends.activeTests.direction === "up" ? (
                  <>
                    <div className="flex items-center gap-1 text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                      <TrendUpIcon className="size-3" weight="bold" />
                      <span className="text-xs font-medium">{stats.trends.activeTests.value}%</span>
                    </div>
                    <span className="text-xs text-muted-foreground">vs last period</span>
                  </>
                ) : stats.trends.activeTests.direction === "down" ? (
                  <>
                    <div className="flex items-center gap-1 text-red-600 bg-red-500/10 px-1.5 py-0.5 rounded-md">
                      <TrendDownIcon className="size-3" weight="bold" />
                      <span className="text-xs font-medium">{stats.trends.activeTests.value}%</span>
                    </div>
                    <span className="text-xs text-muted-foreground">vs last period</span>
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">No change vs last period</span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Total Participants */}
        <div className="p-4 rounded-2xl border border-border/50 bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
              <UsersIcon className="size-5 text-violet-600" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Total Participants</span>
          </div>
          {stats === undefined ? (
            <>
              <Skeleton className="h-8 w-20 mb-2" />
              <Skeleton className="h-4 w-24" />
            </>
          ) : (
            <>
              <div className="text-3xl font-semibold tracking-tight tabular-nums">
                {stats.totalParticipants.toLocaleString()}
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                {stats.trends.totalParticipants.direction === "up" ? (
                  <>
                    <div className="flex items-center gap-1 text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                      <TrendUpIcon className="size-3" weight="bold" />
                      <span className="text-xs font-medium">{stats.trends.totalParticipants.value}%</span>
                    </div>
                    <span className="text-xs text-muted-foreground">vs last period</span>
                  </>
                ) : stats.trends.totalParticipants.direction === "down" ? (
                  <>
                    <div className="flex items-center gap-1 text-red-600 bg-red-500/10 px-1.5 py-0.5 rounded-md">
                      <TrendDownIcon className="size-3" weight="bold" />
                      <span className="text-xs font-medium">{stats.trends.totalParticipants.value}%</span>
                    </div>
                    <span className="text-xs text-muted-foreground">vs last period</span>
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">No change vs last period</span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Average Score */}
        <div className="p-4 rounded-2xl border border-border/50 bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <TrophyIcon className="size-5 text-amber-600" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Average Score</span>
          </div>
          {stats === undefined ? (
            <>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-4 w-24" />
            </>
          ) : (
            <>
              <div className="text-3xl font-semibold tracking-tight tabular-nums">{stats.avgScore}%</div>
              <div className="flex items-center gap-1.5 mt-2">
                {stats.trends.avgScore.direction === "up" ? (
                  <>
                    <div className="flex items-center gap-1 text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                      <TrendUpIcon className="size-3" weight="bold" />
                      <span className="text-xs font-medium">{stats.trends.avgScore.value}%</span>
                    </div>
                    <span className="text-xs text-muted-foreground">vs last period</span>
                  </>
                ) : stats.trends.avgScore.direction === "down" ? (
                  <>
                    <div className="flex items-center gap-1 text-red-600 bg-red-500/10 px-1.5 py-0.5 rounded-md">
                      <TrendDownIcon className="size-3" weight="bold" />
                      <span className="text-xs font-medium">{stats.trends.avgScore.value}%</span>
                    </div>
                    <span className="text-xs text-muted-foreground">vs last period</span>
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">No change vs last period</span>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Performance Chart & Recent Activity */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-[1fr_400px]">
        {/* Test Activity Chart */}
        <div className="rounded-2xl border border-border/50 bg-card h-[360px] flex flex-col overflow-hidden">
          <div className="flex flex-col sm:flex-row shrink-0">
            <div className="flex flex-1 flex-col justify-center gap-1 p-4 sm:p-6 border-b sm:border-b-0">
              <h3 className="text-sm font-medium">Performance Trends</h3>
              <p className="text-xs text-muted-foreground">
                Average scores and attempt volume over time
              </p>
            </div>
            <div className="flex border-t sm:border-t-0 sm:border-l border-border/50">
              {(["avgScore", "attempts"] as const).map((key) => {
                const chart = key as keyof typeof CHART_CONFIG;
                return (
                  <button
                    key={chart}
                    data-active={activeChart === chart}
                    className="data-[active=true]:bg-muted/50 relative flex flex-1 flex-col justify-center gap-1 px-4 py-3 sm:px-6 sm:py-4 text-left border-l first:border-l-0 border-border/50 transition-colors hover:bg-muted/30"
                    onClick={() => setActiveChart(chart)}
                  >
                    <span className="text-muted-foreground text-xs">
                      {CHART_CONFIG[chart].label}
                    </span>
                    <span className="text-xl leading-none font-semibold sm:text-2xl tabular-nums">
                      {key === "avgScore"
                        ? `${chartTotals[key as keyof typeof chartTotals]}%`
                        : chartTotals[
                            key as keyof typeof chartTotals
                          ].toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="px-2 sm:px-4 pb-4 flex-1 overflow-hidden border-t border-border/50">
            {chartData === undefined ? (
              <div className="w-full h-full flex items-center justify-center">
                <Skeleton className="w-full h-full rounded-xl" />
              </div>
            ) : chartData.length === 0 ? (
              <Empty className="border-0 h-full">
                <EmptyHeader>
                  <EmptyTitle>No data available</EmptyTitle>
                  <EmptyDescription>
                    No test completions found for the selected time range
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ChartContainer config={CHART_CONFIG} className="w-full h-full">
                <LineChart
                  accessibilityLayer
                  data={chartData}
                  margin={{
                    left: 12,
                    right: 12,
                    top: 12,
                  }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border/50" />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    minTickGap={32}
                    tickFormatter={(value) => {
                      const date = new Date(value);
                      return date.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      });
                    }}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        className="w-[150px]"
                        labelFormatter={(value) => {
                          return new Date(value).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          });
                        }}
                      />
                    }
                  />
                  <Line
                    dataKey={activeChart}
                    type="monotone"
                    stroke={`var(--color-${activeChart})`}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ChartContainer>
            )}
          </div>
        </div>

        {/* Active & Upcoming Tests */}
        <div className="rounded-2xl border border-border/50 bg-card h-[360px] flex flex-col overflow-hidden">
          <div className="p-4 border-b border-border/50 shrink-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`size-9 rounded-xl flex items-center justify-center ${testsView === "active" ? "bg-emerald-500/10" : "bg-primary/10"}`}>
                  {testsView === "active" ? (
                    <PlayIcon className="size-4 text-emerald-600" weight="fill" />
                  ) : (
                    <CalendarIcon className="size-4 text-primary" weight="fill" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-medium">
                    {testsView === "active" ? "Active Tests" : "Upcoming Tests"}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {testsView === "active"
                      ? "Tests running right now"
                      : "Scheduled tests"}
                  </p>
                </div>
              </div>
              <Select
                value={testsView}
                onValueChange={(value) =>
                  setTestsView(value as "active" | "upcoming")
                }
              >
                <SelectTrigger className="w-[120px] h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="p-4 space-y-2 flex-1 overflow-y-auto">
            {/* Active Tests */}
            {testsView === "active" && (
              <>
                {activeTests == undefined ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full rounded-xl" />
                    ))}
                  </div>
                ) : activeTests.length > 0 ? (
                  <>
                    {activeTests.map((test) => (
                      <Item key={test.id} variant="muted" size="sm" className="rounded-xl">
                        <ItemMedia>
                          <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/10">
                            <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                          </div>
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle className="line-clamp-1 text-sm">
                            {test.name || "Untitled Test"}
                          </ItemTitle>
                          <ItemDescription className="text-xs">
                            {test.participants} in progress
                            {test.timeRemaining &&
                              ` • ${test.timeRemaining} left`}
                          </ItemDescription>
                        </ItemContent>
                        <ItemActions>
                          <Button variant="ghost" size="sm" className="h-7 text-xs rounded-lg">
                            Monitor
                          </Button>
                        </ItemActions>
                      </Item>
                    ))}
                  </>
                ) : (
                  <Empty className="border-0 py-8">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <PlayIcon />
                      </EmptyMedia>
                      <EmptyTitle className="text-sm">No active tests</EmptyTitle>
                      <EmptyDescription className="text-xs">
                        No tests are currently running
                      </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      <Button size="sm" className="rounded-lg" onClick={() => navigate({ to: "/app/tests" })}>
                        Create new test
                      </Button>
                    </EmptyContent>
                  </Empty>
                )}
              </>
            )}

            {/* Upcoming Tests */}
            {testsView === "upcoming" && (
              <>
                {upcomingTests === undefined ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full rounded-xl" />
                    ))}
                  </div>
                ) : upcomingTests.length > 0 ? (
                  <>
                    {upcomingTests.map((test) => (
                      <Item key={test.id} variant="muted" size="sm" className="rounded-xl">
                        <ItemMedia>
                          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary font-semibold text-xs">
                            {test.daysUntil}d
                          </div>
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle className="line-clamp-1 text-sm">
                            {test.name || "Untitled Test"}
                          </ItemTitle>
                          <ItemDescription className="text-xs">
                            {new Date(test.scheduledDate).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                              }
                            )}{" "}
                            at {test.scheduledTime} • {test.registered}{" "}
                            registered
                          </ItemDescription>
                        </ItemContent>
                      </Item>
                    ))}
                  </>
                ) : (
                  <Empty className="border-0 py-8">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <CalendarIcon />
                      </EmptyMedia>
                      <EmptyTitle className="text-sm">No upcoming tests</EmptyTitle>
                      <EmptyDescription className="text-xs">
                        Schedule tests to see them here
                      </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      <Button size="sm" className="rounded-lg" onClick={() => navigate({ to: "/app/tests" })}>
                        Create new test
                      </Button>
                    </EmptyContent>
                  </Empty>
                )}
              </>
            )}
          </div>

          {/* Footer with View All Button - Only show when there are tests */}
          {((testsView === "active" && activeTests && activeTests.length > 0) ||
            (testsView === "upcoming" &&
              upcomingTests &&
              upcomingTests.length > 0)) && (
            <div className="border-t border-border/50 px-4 py-3 shrink-0 flex justify-center bg-muted/30">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs gap-1.5"
                onClick={() =>
                  navigate({
                    to: "/app/tests",
                    search: {
                      tab: testsView === "active" ? "active" : "scheduled",
                    },
                  })
                }
              >
                View all {testsView} tests
                <ArrowRightIcon className="size-3" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Recent Tests */}
      <div className="space-y-4 mt-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-medium">Recent Tests</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              25 most recent finished tests
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg gap-1.5"
            onClick={() => navigate({ to: "/app/tests", search: {tab: "finished"} })}
          >
            See all
            <ArrowRightIcon className="size-3" />
          </Button>
        </div>

        {/* Table Card */}
        <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
          {recentTests === undefined ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : recentTests.length === 0 ? (
            <Empty className="py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <TargetIcon />
                </EmptyMedia>
                <EmptyTitle className="text-sm">No finished tests yet</EmptyTitle>
                <EmptyDescription className="text-xs">
                  Tests will appear here once they're completed
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="pl-4 text-xs font-medium">Test Name</TableHead>
                  <TableHead className="text-xs font-medium">Status</TableHead>
                  <TableHead className="text-xs font-medium">Date</TableHead>
                  <TableHead className="text-xs font-medium">Participants</TableHead>
                  <TableHead className="text-xs font-medium">Avg Score</TableHead>
                  <TableHead className="text-right pr-4 text-xs font-medium">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTests.map((test) => (
                  <TableRow key={test.id} className="hover:bg-muted/30">
                    <TableCell className="pl-4">
                      <div className="font-medium text-sm min-w-0">
                        <div className="truncate">{test.name || "Untitled Test"}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="success" className="text-xs">Finished</Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {new Date(test.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs tabular-nums">{test.participants}</span>
                    </TableCell>
                    <TableCell>
                      {test.avgScore !== null ? (
                        <span className="text-sm font-medium tabular-nums">{test.avgScore}%</span>
                      ) : (
                        <span className="text-muted-foreground text-xs">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right pr-4">
                      <Button variant="ghost" size="icon-sm" className="size-7 rounded-lg">
                        <DotsThreeIcon className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </div>
  );
}
