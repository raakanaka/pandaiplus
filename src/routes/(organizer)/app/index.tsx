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
import { Input } from "@/components/ui/input";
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
import { createFileRoute } from "@tanstack/react-router";
import { Line, LineChart, CartesianGrid, XAxis } from "recharts";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { TargetIcon } from "@phosphor-icons/react/dist/csr/Target";
import { TrophyIcon } from "@phosphor-icons/react/dist/csr/Trophy";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { CaretUpIcon } from "@phosphor-icons/react/dist/csr/CaretUp";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import React, { useState } from "react";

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

// Mock data
type TrendDirection = "up" | "down" | "neutral";

const MOCK_STATS = {
  totalTests: 48,
  activeTests: 3,
  totalParticipants: 1247,
  avgCompletionRate: 87,
  testsThisWeek: 12,
  avgScore: 78,
  trends: {
    totalTests: { value: 12, direction: "up" as TrendDirection },
    activeTests: { value: 0, direction: "neutral" as TrendDirection },
    totalParticipants: { value: 8, direction: "up" as TrendDirection },
    avgScore: { value: 3, direction: "down" as TrendDirection },
  },
};

const MOCK_CHART_DATA = [
  { date: "2024-12-01", avgScore: 76, attempts: 8 },
  { date: "2024-12-02", avgScore: 82, attempts: 12 },
  { date: "2024-12-03", avgScore: 71, attempts: 6 },
  { date: "2024-12-04", avgScore: 79, attempts: 10 },
  { date: "2024-12-05", avgScore: 85, attempts: 15 },
  { date: "2024-12-06", avgScore: 73, attempts: 9 },
  { date: "2024-12-07", avgScore: 68, attempts: 7 },
  { date: "2024-12-08", avgScore: 81, attempts: 11 },
  { date: "2024-12-09", avgScore: 87, attempts: 13 },
  { date: "2024-12-10", avgScore: 74, attempts: 8 },
  { date: "2024-12-11", avgScore: 83, attempts: 14 },
  { date: "2024-12-12", avgScore: 77, attempts: 9 },
  { date: "2024-12-13", avgScore: 80, attempts: 12 },
  { date: "2024-12-14", avgScore: 72, attempts: 10 },
  { date: "2024-12-15", avgScore: 84, attempts: 11 },
  { date: "2024-12-16", avgScore: 88, attempts: 16 },
  { date: "2024-12-17", avgScore: 78, attempts: 13 },
  { date: "2024-12-18", avgScore: 69, attempts: 7 },
  { date: "2024-12-19", avgScore: 86, attempts: 14 },
  { date: "2024-12-20", avgScore: 75, attempts: 9 },
  { date: "2024-12-21", avgScore: 81, attempts: 12 },
  { date: "2024-12-22", avgScore: 89, attempts: 15 },
  { date: "2024-12-23", avgScore: 70, attempts: 8 },
  { date: "2024-12-24", avgScore: 66, attempts: 6 },
  { date: "2024-12-25", avgScore: 62, attempts: 4 },
  { date: "2024-12-26", avgScore: 77, attempts: 10 },
  { date: "2024-12-27", avgScore: 85, attempts: 13 },
  { date: "2024-12-28", avgScore: 79, attempts: 11 },
  { date: "2024-12-29", avgScore: 83, attempts: 14 },
  { date: "2024-12-30", avgScore: 80, attempts: 12 },
];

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

const MOCK_ACTIVE_TESTS = [
  {
    id: "1",
    name: "JavaScript Fundamentals Assessment",
    participants: 24,
    timeRemaining: "2h 15m",
    status: "active" as const,
  },
  {
    id: "2",
    name: "React Advanced Concepts",
    participants: 18,
    timeRemaining: "45m",
    status: "active" as const,
  },
  {
    id: "3",
    name: "SQL Database Query Challenge",
    participants: 32,
    timeRemaining: "1h 30m",
    status: "active" as const,
  },
  {
    id: "4",
    name: "TypeScript Advanced Topics",
    participants: 15,
    timeRemaining: "3h 20m",
    status: "active" as const,
  },
  {
    id: "5",
    name: "Python Programming Basics",
    participants: 28,
    timeRemaining: "55m",
    status: "active" as const,
  },
];

const MOCK_UPCOMING_TESTS = [
  {
    id: "1",
    name: "System Design Interview",
    scheduledDate: "2024-01-20",
    scheduledTime: "10:00 AM",
    daysUntil: 5,
    registered: 0,
  },
  {
    id: "2",
    name: "Mobile Development Challenge",
    scheduledDate: "2024-01-16",
    scheduledTime: "2:00 PM",
    daysUntil: 1,
    registered: 12,
  },
  {
    id: "3",
    name: "Cloud Architecture Assessment",
    scheduledDate: "2024-01-22",
    scheduledTime: "9:00 AM",
    daysUntil: 7,
    registered: 24,
  },
  {
    id: "4",
    name: "Backend API Development",
    scheduledDate: "2024-01-18",
    scheduledTime: "3:00 PM",
    daysUntil: 3,
    registered: 8,
  },
  {
    id: "5",
    name: "Data Structures & Algorithms",
    scheduledDate: "2024-01-25",
    scheduledTime: "11:00 AM",
    daysUntil: 10,
    registered: 18,
  },
];

const MOCK_RECENT_TESTS = [
  {
    id: "1",
    name: "Frontend Developer Assessment 2024",
    status: "completed",
    date: "2024-01-15",
    participants: 45,
    avgScore: 82,
  },
  {
    id: "2",
    name: "Data Structures & Algorithms",
    status: "completed",
    date: "2024-01-14",
    participants: 38,
    avgScore: 76,
  },
  {
    id: "3",
    name: "System Design Interview",
    status: "scheduled",
    date: "2024-01-20",
    participants: 0,
    avgScore: null,
  },
  {
    id: "4",
    name: "TypeScript Advanced Topics",
    status: "completed",
    date: "2024-01-12",
    participants: 52,
    avgScore: 88,
  },
  {
    id: "5",
    name: "Backend API Development",
    status: "active",
    date: "2024-01-15",
    participants: 28,
    avgScore: null,
  },
  {
    id: "6",
    name: "AWS Cloud Practitioner Mock Exam",
    status: "completed",
    date: "2024-01-10",
    participants: 67,
    avgScore: 71,
  },
  {
    id: "7",
    name: "Python Programming Basics",
    status: "completed",
    date: "2024-01-08",
    participants: 89,
    avgScore: 79,
  },
  {
    id: "8",
    name: "Mobile Development Challenge",
    status: "draft",
    date: "2024-01-16",
    participants: 0,
    avgScore: null,
  },
];

function RouteComponent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("date-desc");
  const [timeRange, setTimeRange] = useState("30");
  const [activeChart, setActiveChart] =
    useState<keyof typeof CHART_CONFIG>("avgScore");
  const [testsView, setTestsView] = useState<"active" | "upcoming">("active");

  const chartTotals = React.useMemo(
    () => ({
      avgScore: Math.round(
        MOCK_CHART_DATA.reduce((acc, curr) => acc + curr.avgScore, 0) /
          MOCK_CHART_DATA.length
      ),
      attempts: MOCK_CHART_DATA.reduce((acc, curr) => acc + curr.attempts, 0),
    }),
    []
  );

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
        <Select value={timeRange} onValueChange={setTimeRange}>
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
        <Card className="border-none bg-secondary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tests</CardTitle>
            <TargetIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{MOCK_STATS.totalTests}</div>
            <div className="flex items-center gap-1 mt-1">
              {MOCK_STATS.trends.totalTests.direction === "up" ? (
                <>
                  <CaretUpIcon className="size-3 text-green-500" />
                  <p className="text-xs text-green-500">
                    {MOCK_STATS.trends.totalTests.value}%{" "}
                    <span className="text-muted-foreground">vs last period</span>
                  </p>
                </>
              ) : MOCK_STATS.trends.totalTests.direction === "down" ? (
                <>
                  <CaretDownIcon className="size-3 text-red-500" />
                  <p className="text-xs text-red-500">
                    {MOCK_STATS.trends.totalTests.value}%{" "}
                    <span className="text-muted-foreground">vs last period</span>
                  </p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No change vs last period
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none bg-secondary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tests</CardTitle>
            <PlayIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{MOCK_STATS.activeTests}</div>
            <div className="flex items-center gap-1 mt-1">
              <p className="text-xs text-muted-foreground">
                No change{" "}
                <span className="text-muted-foreground">vs last period</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none bg-secondary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Participants
            </CardTitle>
            <UsersIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {MOCK_STATS.totalParticipants.toLocaleString()}
            </div>
            <div className="flex items-center gap-1 mt-1">
              {MOCK_STATS.trends.totalParticipants.direction === "up" ? (
                <>
                  <CaretUpIcon className="size-3 text-green-500" />
                  <p className="text-xs text-green-500">
                    {MOCK_STATS.trends.totalParticipants.value}%{" "}
                    <span className="text-muted-foreground">vs last period</span>
                  </p>
                </>
              ) : MOCK_STATS.trends.totalParticipants.direction === "down" ? (
                <>
                  <CaretDownIcon className="size-3 text-red-500" />
                  <p className="text-xs text-red-500">
                    {MOCK_STATS.trends.totalParticipants.value}%{" "}
                    <span className="text-muted-foreground">vs last period</span>
                  </p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No change vs last period
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none bg-secondary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Average Score
            </CardTitle>
            <TrophyIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{MOCK_STATS.avgScore}%</div>
            <div className="flex items-center gap-1 mt-1">
              {MOCK_STATS.trends.avgScore.direction === "up" ? (
                <>
                  <CaretUpIcon className="size-3 text-green-500" />
                  <p className="text-xs text-green-500">
                    {MOCK_STATS.trends.avgScore.value}%{" "}
                    <span className="text-muted-foreground">vs last period</span>
                  </p>
                </>
              ) : MOCK_STATS.trends.avgScore.direction === "down" ? (
                <>
                  <CaretDownIcon className="size-3 text-red-500" />
                  <p className="text-xs text-red-500">
                    {MOCK_STATS.trends.avgScore.value}%{" "}
                    <span className="text-muted-foreground">vs last period</span>
                  </p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No change vs last period
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Chart & Recent Activity */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-[1fr_380px]">
        {/* Test Activity Chart */}
        <Card className="py-0 h-[440px] flex flex-col">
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
                    <span className="text-muted-foreground text-xs">
                      {CHART_CONFIG[chart].label}
                    </span>
                    <span className="text-lg leading-none font-bold sm:text-3xl">
                      {key === "avgScore"
                        ? `${chartTotals[key as keyof typeof chartTotals]}%`
                        : chartTotals[key as keyof typeof chartTotals].toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardHeader>
          <CardContent className="px-2 sm:p-6 flex-1 overflow-hidden">
            <ChartContainer
              config={CHART_CONFIG}
              className="w-full h-full"
            >
              <LineChart
                accessibilityLayer
                data={MOCK_CHART_DATA}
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
          </CardContent>
        </Card>

        {/* Active & Upcoming Tests */}
        <Card className="h-[440px] flex flex-col">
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
              <Select value={testsView} onValueChange={(value) => setTestsView(value as "active" | "upcoming")}>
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
            {testsView === "active" && MOCK_ACTIVE_TESTS.length > 0 && (
              <>
                {MOCK_ACTIVE_TESTS.map((test) => (
                  <Item key={test.id} variant="muted" size="sm">
                    <ItemMedia>
                      <div className="flex size-8 items-center justify-center rounded-full bg-green-500/10">
                        <div className="size-2 rounded-full bg-green-500 animate-pulse" />
                      </div>
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle className="line-clamp-1">{test.name}</ItemTitle>
                      <ItemDescription>
                        {test.participants} active • {test.timeRemaining} left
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
            )}

            {/* Empty State for Active */}
            {testsView === "active" && MOCK_ACTIVE_TESTS.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <PlayIcon className="size-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  No active tests right now
                </p>
              </div>
            )}

            {/* Upcoming Tests */}
            {testsView === "upcoming" && MOCK_UPCOMING_TESTS.length > 0 && (
              <>
                {MOCK_UPCOMING_TESTS.map((test) => (
                  <Item key={test.id} variant="muted" size="sm">
                    <ItemMedia>
                      <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary font-semibold text-sm">
                        {test.daysUntil}d
                      </div>
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle className="line-clamp-1">{test.name}</ItemTitle>
                      <ItemDescription>
                        {new Date(test.scheduledDate).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                          }
                        )}{" "}
                        at {test.scheduledTime} • {test.registered} registered
                      </ItemDescription>
                    </ItemContent>
                  </Item>
                ))}
              </>
            )}

            {/* Empty State for Upcoming */}
            {testsView === "upcoming" && MOCK_UPCOMING_TESTS.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CalendarIcon className="size-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  No upcoming tests scheduled
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Tests */}
      <div className="space-y-4 mt-10">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-medium">Recent Tests</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Your latest test activity
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search tests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 w-full sm:w-[200px]"
              />
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-[160px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date-desc">Newest First</SelectItem>
                <SelectItem value="date-asc">Oldest First</SelectItem>
                <SelectItem value="score-desc">Highest Score</SelectItem>
                <SelectItem value="score-asc">Lowest Score</SelectItem>
                <SelectItem value="participants-desc">
                  Most Participants
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table Card */}
        <Card>
          <CardContent className="p-0">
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
              {MOCK_RECENT_TESTS.map((test) => (
                <TableRow key={test.id}>
                  <TableCell className="pl-6">
                    <div className="font-medium min-w-0">
                      <div className="truncate">{test.name}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        test.status === "completed"
                          ? "success"
                          : test.status === "active"
                            ? "default"
                            : test.status === "scheduled"
                              ? "secondary"
                              : "outline"
                      }
                    >
                      {test.status.charAt(0).toUpperCase() +
                        test.status.slice(1)}
                    </Badge>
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
                      <span className="text-muted-foreground text-sm">-</span>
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
