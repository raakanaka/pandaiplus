import LayoutTransition from "@/components/layout/layout-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { CaretUpIcon } from "@phosphor-icons/react/dist/csr/CaretUp";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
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
        <Card className="border-none bg-secondary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tests</CardTitle>
            <TargetIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {stats === undefined ? (
              <>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-4 w-32" />
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">{stats.totalTests}</div>
                <div className="flex items-center gap-1 mt-1">
                  {stats.trends.totalTests.direction === "up" ? (
                    <>
                      <CaretUpIcon className="size-3 text-green-500" />
                      <p className="text-xs text-green-500">
                        {stats.trends.totalTests.value}%{" "}
                        <span className="text-muted-foreground">
                          vs last period
                        </span>
                      </p>
                    </>
                  ) : stats.trends.totalTests.direction === "down" ? (
                    <>
                      <CaretDownIcon className="size-3 text-red-500" />
                      <p className="text-xs text-red-500">
                        {stats.trends.totalTests.value}%{" "}
                        <span className="text-muted-foreground">
                          vs last period
                        </span>
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No change vs last period
                    </p>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Active Tests */}
        <Card className="border-none bg-secondary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tests</CardTitle>
            <PlayIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {stats === undefined ? (
              <>
                <Skeleton className="h-8 w-12 mb-2" />
                <Skeleton className="h-4 w-32" />
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">{stats.activeTests}</div>
                <div className="flex items-center gap-1 mt-1">
                  {stats.trends.activeTests.direction === "up" ? (
                    <>
                      <CaretUpIcon className="size-3 text-green-500" />
                      <p className="text-xs text-green-500">
                        {stats.trends.activeTests.value}%{" "}
                        <span className="text-muted-foreground">
                          vs last period
                        </span>
                      </p>
                    </>
                  ) : stats.trends.activeTests.direction === "down" ? (
                    <>
                      <CaretDownIcon className="size-3 text-red-500" />
                      <p className="text-xs text-red-500">
                        {stats.trends.activeTests.value}%{" "}
                        <span className="text-muted-foreground">
                          vs last period
                        </span>
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No change vs last period
                    </p>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Total Participants */}
        <Card className="border-none bg-secondary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Participants
            </CardTitle>
            <UsersIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {stats === undefined ? (
              <>
                <Skeleton className="h-8 w-20 mb-2" />
                <Skeleton className="h-4 w-32" />
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {stats.totalParticipants.toLocaleString()}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  {stats.trends.totalParticipants.direction === "up" ? (
                    <>
                      <CaretUpIcon className="size-3 text-green-500" />
                      <p className="text-xs text-green-500">
                        {stats.trends.totalParticipants.value}%{" "}
                        <span className="text-muted-foreground">
                          vs last period
                        </span>
                      </p>
                    </>
                  ) : stats.trends.totalParticipants.direction === "down" ? (
                    <>
                      <CaretDownIcon className="size-3 text-red-500" />
                      <p className="text-xs text-red-500">
                        {stats.trends.totalParticipants.value}%{" "}
                        <span className="text-muted-foreground">
                          vs last period
                        </span>
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No change vs last period
                    </p>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Average Score */}
        <Card className="border-none bg-secondary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <TrophyIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {stats === undefined ? (
              <>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-4 w-32" />
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">{stats.avgScore}%</div>
                <div className="flex items-center gap-1 mt-1">
                  {stats.trends.avgScore.direction === "up" ? (
                    <>
                      <CaretUpIcon className="size-3 text-green-500" />
                      <p className="text-xs text-green-500">
                        {stats.trends.avgScore.value}%{" "}
                        <span className="text-muted-foreground">
                          vs last period
                        </span>
                      </p>
                    </>
                  ) : stats.trends.avgScore.direction === "down" ? (
                    <>
                      <CaretDownIcon className="size-3 text-red-500" />
                      <p className="text-xs text-red-500">
                        {stats.trends.avgScore.value}%{" "}
                        <span className="text-muted-foreground">
                          vs last period
                        </span>
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No change vs last period
                    </p>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Performance Chart & Recent Activity */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-[1fr_380px]">
        {/* Test Activity Chart */}
        <Card className="py-0 h-[360px] flex flex-col">
          <CardHeader className="flex flex-col items-stretch border-b !p-0 sm:flex-row shrink-0">
            <div className="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:!py-6">
              <CardTitle>Performance Trends</CardTitle>
              <CardDescription>
                Average scores and attempt volume over time
              </CardDescription>
            </div>
            <div className="flex">
              {(["avgScore", "attempts"] as const).map((key) => {
                const chart = key as keyof typeof CHART_CONFIG;
                return (
                  <button
                    key={chart}
                    data-active={activeChart === chart}
                    className="data-[active=true]:bg-muted/50 relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l sm:border-t-0 sm:border-l sm:px-8 sm:py-6"
                    onClick={() => setActiveChart(chart)}
                  >
                    <span className="text-muted-foreground text-xs w-20">
                      {CHART_CONFIG[chart].label}
                    </span>
                    <span className="text-lg leading-none font-bold sm:text-3xl">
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
          </CardHeader>
          <CardContent className="px-2 sm:p-6 flex-1 overflow-hidden">
            {chartData === undefined ? (
              <div className="w-full h-full flex items-center justify-center">
                <Skeleton className="w-full h-full" />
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
                  }}
                >
                  <CartesianGrid vertical={false} />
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
          </CardContent>
        </Card>

        {/* Active & Upcoming Tests */}
        <Card className="h-[360px] flex flex-col">
          <CardHeader className="shrink-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-base">
                  {testsView === "active" ? "Active Tests" : "Upcoming Tests"}
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  {testsView === "active"
                    ? "Tests running right now"
                    : "Scheduled tests"}
                </p>
              </div>
              <Select
                value={testsView}
                onValueChange={(value) =>
                  setTestsView(value as "active" | "upcoming")
                }
              >
                <SelectTrigger className="w-[140px] h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 flex-1 overflow-y-auto">
            {/* Active Tests */}
            {testsView === "active" && (
              <>
                {activeTests == undefined ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : activeTests.length > 0 ? (
                  <>
                    {activeTests.map((test) => (
                      <Item key={test.id} variant="muted" size="sm">
                        <ItemMedia>
                          <div className="flex size-8 items-center justify-center rounded-full bg-green-500/10">
                            <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                          </div>
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle className="line-clamp-1">
                            {test.name || "Untitled Test"}
                          </ItemTitle>
                          <ItemDescription>
                            {test.participants} in progress
                            {test.timeRemaining &&
                              ` • ${test.timeRemaining} left`}
                          </ItemDescription>
                        </ItemContent>
                        <ItemActions>
                          <Button variant="ghost" size="sm">
                            Monitor
                          </Button>
                        </ItemActions>
                      </Item>
                    ))}
                  </>
                ) : (
                  <Empty className="border-0">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <PlayIcon />
                      </EmptyMedia>
                      <EmptyTitle>No active tests</EmptyTitle>
                      <EmptyDescription>
                        No tests are currently running
                      </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      <Button onClick={() => navigate({ to: "/app/tests" })}>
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
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : upcomingTests.length > 0 ? (
                  <>
                    {upcomingTests.map((test) => (
                      <Item key={test.id} variant="muted" size="sm">
                        <ItemMedia>
                          <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary font-semibold text-sm">
                            {test.daysUntil}d
                          </div>
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle className="line-clamp-1">
                            {test.name || "Untitled Test"}
                          </ItemTitle>
                          <ItemDescription>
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
                  <Empty className="border-0">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <CalendarIcon />
                      </EmptyMedia>
                      <EmptyTitle>No upcoming tests</EmptyTitle>
                      <EmptyDescription>
                        Schedule tests to see them here
                      </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      <Button onClick={() => navigate({ to: "/app/tests" })}>
                        Create new test
                      </Button>
                    </EmptyContent>
                  </Empty>
                )}
              </>
            )}
          </CardContent>

          {/* Footer with View All Button - Only show when there are tests */}
          {((testsView === "active" && activeTests && activeTests.length > 0) ||
            (testsView === "upcoming" &&
              upcomingTests &&
              upcomingTests.length > 0)) && (
            <div className="border-t px-6 py-3 shrink-0 flex justify-center">
              <Button
                variant="ghost"
                className="w-max"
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
              </Button>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Tests */}
      <div className="space-y-4 mt-10">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-medium">Recent Tests</h2>
            <p className="text-xs text-muted-foreground mt-1">
              25 most recent finished tests
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate({ to: "/app/tests", search: {tab: "finished"} })}
          >
            See all
          </Button>
        </div>

        {/* Table Card */}
        <Card>
          <CardContent className="p-0">
            {recentTests === undefined ? (
              <div className="p-6 space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : recentTests.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <TargetIcon />
                  </EmptyMedia>
                  <EmptyTitle>No finished tests yet</EmptyTitle>
                  <EmptyDescription>
                    Tests will appear here once they're completed
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary">
                    <TableHead className="pl-6">Test Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Participants</TableHead>
                    <TableHead>Avg Score</TableHead>
                    <TableHead className="text-right pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTests.map((test) => (
                    <TableRow key={test.id}>
                      <TableCell className="pl-6">
                        <div className="font-medium min-w-0">
                          <div className="truncate">{test.name || "Untitled Test"}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="success">Finished</Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {new Date(test.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{test.participants}</span>
                      </TableCell>
                      <TableCell>
                        {test.avgScore !== null ? (
                          <span className="font-medium">{test.avgScore}%</span>
                        ) : (
                          <span className="text-muted-foreground text-sm">
                            -
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button variant="ghost" size="icon-sm">
                          <DotsThreeIcon className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
