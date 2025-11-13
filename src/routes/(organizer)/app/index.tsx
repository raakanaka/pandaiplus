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
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { TargetIcon } from "@phosphor-icons/react/dist/csr/Target";
import { TrophyIcon } from "@phosphor-icons/react/dist/csr/Trophy";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { CaretUpIcon } from "@phosphor-icons/react/dist/csr/CaretUp";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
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

const MOCK_TOP_PERFORMING_TESTS = [
  {
    id: "1",
    name: "TypeScript Advanced Topics",
    avgScore: 88,
    completionRate: 96,
    participants: 52,
  },
  {
    id: "2",
    name: "Frontend Developer Assessment 2024",
    avgScore: 82,
    completionRate: 93,
    participants: 45,
  },
  {
    id: "3",
    name: "Python Programming Basics",
    avgScore: 79,
    completionRate: 91,
    participants: 89,
  },
];

const MOCK_RECENT_ACTIVITY = [
  {
    id: "1",
    user: "Sarah Johnson",
    test: "React Advanced Concepts",
    time: "2m ago",
  },
  {
    id: "2",
    user: "Michael Chen",
    test: "JavaScript Fundamentals Assessment",
    time: "5m ago",
  },
  {
    id: "3",
    user: "Emily Davis",
    test: "TypeScript Advanced Topics",
    time: "12m ago",
  },
  {
    id: "4",
    user: "James Wilson",
    test: "SQL Database Query Challenge",
    time: "18m ago",
  },
  {
    id: "5",
    user: "Lisa Anderson",
    test: "Frontend Developer Assessment 2024",
    time: "25m ago",
  },
];

const MOCK_ACTIVE_TESTS = [
  {
    id: "1",
    name: "JavaScript Fundamentals Assessment",
    participants: 24,
    timeRemaining: "2h 15m",
    status: "active",
  },
  {
    id: "2",
    name: "React Advanced Concepts",
    participants: 18,
    timeRemaining: "45m",
    status: "active",
  },
  {
    id: "3",
    name: "SQL Database Query Challenge",
    participants: 32,
    timeRemaining: "1h 30m",
    status: "active",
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
  const [topCategory, setTopCategory] = useState<
    "score" | "completions" | "rate"
  >("score");
  const [timeRange, setTimeRange] = useState("30");
  const [activeChart, setActiveChart] =
    useState<keyof typeof CHART_CONFIG>("avgScore");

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

      {/* Test Activity Chart */}
      <Card className="py-0">
        <CardHeader className="flex flex-col items-stretch border-b !p-0 sm:flex-row">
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
        <CardContent className="px-2 sm:p-6">
          <ChartContainer
            config={CHART_CONFIG}
            className="aspect-auto h-[250px] w-full"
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

      {/* Top Performing Tests & Recent Activity */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        {/* Top Performing Tests */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-base">Best Tests</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  {topCategory === "score"
                    ? "Tests with highest average scores"
                    : topCategory === "completions"
                      ? "Tests with most participants"
                      : "Tests with highest completion rate"}
                </p>
              </div>
              <Select
                value={topCategory}
                onValueChange={(value) =>
                  setTopCategory(value as "score" | "completions" | "rate")
                }
              >
                <SelectTrigger className="w-[180px] h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="score">Best Average Score</SelectItem>
                  <SelectItem value="completions">Most Participants</SelectItem>
                  <SelectItem value="rate">Highest Completion</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {(topCategory === "score"
              ? [...MOCK_TOP_PERFORMING_TESTS].sort(
                  (a, b) => b.avgScore - a.avgScore
                )
              : topCategory === "completions"
                ? [...MOCK_TOP_PERFORMING_TESTS].sort(
                    (a, b) => b.participants - a.participants
                  )
                : [...MOCK_TOP_PERFORMING_TESTS].sort(
                    (a, b) => b.completionRate - a.completionRate
                  )
            ).map((test, index) => (
              <div key={test.id} className="flex items-center gap-3">
                <div
                  className={`flex size-8 items-center justify-center rounded-full font-semibold text-sm ${
                    index === 0
                      ? "bg-amber-500/10 text-amber-500"
                      : index === 1
                        ? "bg-gray-500/10 text-gray-500"
                        : "bg-orange-500/10 text-orange-500"
                  }`}
                >
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">
                    {test.name}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{test.participants} participants</span>
                    <span>•</span>
                    <span>{test.completionRate}% completed</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-sm">
                    {topCategory === "score"
                      ? `${test.avgScore}%`
                      : topCategory === "completions"
                        ? test.participants
                        : `${test.completionRate}%`}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {topCategory === "score"
                      ? "Score"
                      : topCategory === "completions"
                        ? "People"
                        : "Completed"}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Activity</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Latest test activity
            </p>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {MOCK_RECENT_ACTIVITY.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="font-medium truncate">{activity.user}</span>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-muted-foreground truncate">
                    {activity.test}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {activity.time}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Active Tests */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Active Tests</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Tests currently in progress
              </p>
            </div>
            <Badge variant="success" className="ml-auto">
              {MOCK_ACTIVE_TESTS.length} Running
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Test Name</TableHead>
                <TableHead>Participants</TableHead>
                <TableHead>Time Remaining</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right pr-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_ACTIVE_TESTS.map((test) => (
                <TableRow key={test.id}>
                  <TableCell className="pl-6">
                    <div className="font-medium">{test.name}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <UsersIcon className="size-4 text-muted-foreground" />
                      <span className="font-medium">{test.participants}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <ClockIcon className="size-4 text-muted-foreground" />
                      <span className="text-sm">{test.timeRemaining}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="success">
                      <span className="inline-block size-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse" />
                      Live
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <Button variant="ghost" size="sm">
                      Monitor
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Recent Tests */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base">Recent Tests</CardTitle>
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
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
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
  );
}
