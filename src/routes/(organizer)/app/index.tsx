import LayoutTransition from "@/components/layout/layout-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { TargetIcon } from "@phosphor-icons/react/dist/csr/Target";
import { TrophyIcon } from "@phosphor-icons/react/dist/csr/Trophy";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { CaretUpIcon } from "@phosphor-icons/react/dist/csr/CaretUp";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { BellIcon } from "@phosphor-icons/react/dist/csr/Bell";
import { useState } from "react";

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
const MOCK_STATS = {
  totalTests: 48,
  activeTests: 3,
  totalParticipants: 1247,
  avgCompletionRate: 87,
  testsThisWeek: 12,
  avgScore: 78,
  trends: {
    totalTests: { value: 12, direction: "up" as const },
    activeTests: { value: 0, direction: "neutral" as const },
    totalParticipants: { value: 8, direction: "up" as const },
    avgScore: { value: 3, direction: "down" as const },
  },
};

const MOCK_ALERTS = [
  {
    id: "1",
    type: "warning" as const,
    title: "Low completion rate",
    description: "Backend API Development has only 45% completion",
    action: "Review Test",
  },
  {
    id: "2",
    type: "info" as const,
    title: "Test ending soon",
    description: "JavaScript Fundamentals Assessment ends in 45 minutes",
    action: "Monitor",
  },
  {
    id: "3",
    type: "warning" as const,
    title: "No participants yet",
    description: "System Design Interview scheduled for tomorrow has 0 signups",
    action: "Check Access",
  },
];

const MOCK_UPCOMING_TESTS = [
  {
    id: "1",
    name: "System Design Interview",
    date: "2024-01-20",
    time: "10:00 AM",
    daysUntil: 5,
    participants: 0,
  },
  {
    id: "2",
    name: "Mobile Development Challenge",
    date: "2024-01-16",
    time: "2:00 PM",
    daysUntil: 1,
    participants: 12,
  },
  {
    id: "3",
    name: "Cloud Architecture Assessment",
    date: "2024-01-22",
    time: "9:00 AM",
    daysUntil: 7,
    participants: 24,
  },
];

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

      {/* Alerts & Upcoming Tests */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        {/* Alerts */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Important Alerts</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  Items that need your attention
                </p>
              </div>
              <BellIcon className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {MOCK_ALERTS.map((alert) => (
              <div
                key={alert.id}
                className={`flex items-start gap-3 p-3 rounded-lg border ${
                  alert.type === "warning"
                    ? "bg-amber-500/5 border-amber-500/20"
                    : "bg-blue-500/5 border-blue-500/20"
                }`}
              >
                <WarningIcon
                  className={`size-5 mt-0.5 ${
                    alert.type === "warning"
                      ? "text-amber-500"
                      : "text-blue-500"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{alert.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {alert.description}
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="shrink-0">
                  {alert.action}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Upcoming Tests */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Upcoming Tests</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  Scheduled in the next 7 days
                </p>
              </div>
              <CalendarIcon className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {MOCK_UPCOMING_TESTS.map((test) => (
              <div
                key={test.id}
                className="flex items-center gap-3 p-3 rounded-lg border bg-secondary/50"
              >
                <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary font-semibold">
                  {test.daysUntil}d
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{test.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(test.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    at {test.time} • {test.participants} registered
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  View
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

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
