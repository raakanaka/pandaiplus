import { useState, useMemo } from "react";
import { useParams } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Users,
  Trophy,
  Target,
  Clock,
  Download,
  Search,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

export default function AnalyticsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("score-desc");
  const [showDummyData, setShowDummyData] = useState(false);

  // Fetch analytics data
  const analytics = useQuery(api.organizer.testResult.getComprehensiveAnalytics, {
    testId: testId as Id<"test">,
  });

  const resultsWithScores = useQuery(api.organizer.testResult.getResultsWithScores, {
    testId: testId as Id<"test">,
  });

  const progress = useQuery(api.organizer.testResult.getProgress, {
    testId: testId as Id<"test">,
  });

  // Dummy data for preview
  const dummyAnalytics = {
    testTitle: "Sample Test",
    overview: {
      totalParticipants: 25,
      completedParticipants: 20,
      completionRate: 80,
      averageScore: 72.5,
      medianScore: 75,
      highestScore: 95,
      lowestScore: 45,
      averageTimeSpent: 1800,
    },
    scoreDistribution: {
      "0-20": 1,
      "20-40": 2,
      "40-60": 5,
      "60-80": 10,
      "80-100": 7,
    },
    hardestQuestions: [
      { questionId: "1" as any, question: "What is the time complexity of quicksort?", successRate: 35, totalAttempts: 25, correctAttempts: 9 },
      { questionId: "2" as any, question: "Explain the CAP theorem", successRate: 42, totalAttempts: 25, correctAttempts: 11 },
      { questionId: "3" as any, question: "What is a closure in JavaScript?", successRate: 48, totalAttempts: 25, correctAttempts: 12 },
    ],
    easiestQuestions: [
      { questionId: "4" as any, question: "What does HTML stand for?", successRate: 96, totalAttempts: 25, correctAttempts: 24 },
      { questionId: "5" as any, question: "What is 2 + 2?", successRate: 92, totalAttempts: 25, correctAttempts: 23 },
      { questionId: "6" as any, question: "What is the capital of France?", successRate: 88, totalAttempts: 25, correctAttempts: 22 },
    ],
    sectionAnalysis: [
      { sectionId: "1" as any, sectionTitle: "Programming Fundamentals", averageScore: 75, questionsCount: 10, completedBy: 20 },
      { sectionId: "2" as any, sectionTitle: "Advanced Topics", averageScore: 68, questionsCount: 8, completedBy: 18 },
    ],
  };

  const dummyResults = [
    {
      participantId: "1" as any,
      participantName: "Alice Johnson",
      participantImage: undefined,
      attempts: [{ finishedAt: Date.now(), startedAt: Date.now() - 1200000 } as any],
      totalScore: 85,
      maxPossibleScore: 100,
      percentage: 85,
      isCompleted: true,
    },
    {
      participantId: "2" as any,
      participantName: "Bob Smith",
      participantImage: undefined,
      attempts: [{ finishedAt: Date.now(), startedAt: Date.now() - 1800000 } as any],
      totalScore: 78,
      maxPossibleScore: 100,
      percentage: 78,
      isCompleted: true,
    },
    {
      participantId: "3" as any,
      participantName: "Carol Davis",
      participantImage: undefined,
      attempts: [{ finishedAt: Date.now(), startedAt: Date.now() - 1500000 } as any],
      totalScore: 92,
      maxPossibleScore: 100,
      percentage: 92,
      isCompleted: true,
    },
  ];

  const dummyProgress = {
    workingInProgress: 5,
    submissions: 20,
    averageTime: 1500,
    completitionRate: 80,
  };

  // Use dummy data if no real data and showDummyData is true
  const hasRealData = resultsWithScores && resultsWithScores.length > 0;
  const displayAnalytics = hasRealData ? analytics : (showDummyData ? dummyAnalytics : analytics);
  const displayResults = hasRealData ? resultsWithScores : (showDummyData ? dummyResults : resultsWithScores);
  const displayProgress = progress || (showDummyData ? dummyProgress : progress);

  // Filter and sort participants
  const filteredAndSortedParticipants = useMemo(() => {
    if (!displayResults) return [];

    let result = [...displayResults];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((p) =>
        p.participantName?.toLowerCase().includes(query)
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case "score-desc":
          return (b.percentage || 0) - (a.percentage || 0);
        case "score-asc":
          return (a.percentage || 0) - (b.percentage || 0);
        case "name-asc":
          return (a.participantName || "").localeCompare(b.participantName || "");
        case "name-desc":
          return (b.participantName || "").localeCompare(a.participantName || "");
        case "time-asc": {
          const aTime = calculateTotalTime(a.attempts);
          const bTime = calculateTotalTime(b.attempts);
          return aTime - bTime;
        }
        case "time-desc": {
          const aTime = calculateTotalTime(a.attempts);
          const bTime = calculateTotalTime(b.attempts);
          return bTime - aTime;
        }
        default:
          return 0;
      }
    });

    return result;
  }, [displayResults, searchQuery, sortBy]);

  // Calculate total time spent from attempts
  const calculateTotalTime = (attempts: any[]) => {
    return attempts.reduce((total, attempt) => {
      if (attempt.finishedAt && attempt.startedAt) {
        return total + (attempt.finishedAt - attempt.startedAt);
      }
      return total;
    }, 0) / 1000; // Convert to seconds
  };

  // Format time helper
  const formatTime = (seconds: number | undefined) => {
    if (!seconds) return "-";
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours > 0) {
      return `${hours}h ${remainingMinutes}m`;
    }
    return `${minutes}m`;
  };

  // Export to CSV
  const handleExport = () => {
    if (!filteredAndSortedParticipants || filteredAndSortedParticipants.length === 0) {
      return;
    }

    const headers = ["Name", "Score", "Percentage", "Status", "Time Taken"];
    const rows = filteredAndSortedParticipants.map((p) => [
      p.participantName || "Unknown",
      `${p.totalScore}/${p.maxPossibleScore}`,
      `${Math.round(p.percentage || 0)}%`,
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
    link.setAttribute("download", `test-results-${Date.now()}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Prepare score distribution data for chart
  const scoreDistributionData = useMemo(() => {
    if (!displayAnalytics?.scoreDistribution) return [];

    return [
      { range: "0-20%", count: displayAnalytics.scoreDistribution["0-20"] || 0 },
      { range: "20-40%", count: displayAnalytics.scoreDistribution["20-40"] || 0 },
      { range: "40-60%", count: displayAnalytics.scoreDistribution["40-60"] || 0 },
      { range: "60-80%", count: displayAnalytics.scoreDistribution["60-80"] || 0 },
      { range: "80-100%", count: displayAnalytics.scoreDistribution["80-100"] || 0 },
    ];
  }, [displayAnalytics]);

  // Color for score distribution bars
  const getBarColor = (range: string) => {
    if (range === "0-20%") return "#ef4444"; // red
    if (range === "20-40%") return "#f97316"; // orange
    if (range === "40-60%") return "#eab308"; // yellow
    if (range === "60-80%") return "#84cc16"; // lime
    return "#22c55e"; // green
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Test Results</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Comprehensive analytics and participant performance
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!hasRealData && (
            <Button
              onClick={() => setShowDummyData(!showDummyData)}
              variant="outline"
              size="sm"
            >
              {showDummyData ? "Hide" : "Show"} Preview
            </Button>
          )}
          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="size-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Overview Stats Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
            <Users className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayAnalytics?.overview.totalParticipants || 0}</div>
            <p className="text-xs text-muted-foreground">
              {displayProgress?.submissions || 0} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Trophy className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {displayAnalytics?.overview.averageScore ? `${Math.round(displayAnalytics.overview.averageScore)}%` : "-"}
            </div>
            <p className="text-xs text-muted-foreground">
              Median: {displayAnalytics?.overview.medianScore ? `${Math.round(displayAnalytics.overview.medianScore)}%` : "-"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <Target className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {displayProgress?.completitionRate ? `${Math.round(displayProgress.completitionRate)}%` : "-"}
            </div>
            <p className="text-xs text-muted-foreground">
              {displayProgress?.submissions || 0} of {displayAnalytics?.overview.totalParticipants || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Time</CardTitle>
            <Clock className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatTime(displayProgress?.averageTime)}</div>
            <p className="text-xs text-muted-foreground">Per participant</p>
          </CardContent>
        </Card>
      </div>

      {/* Score Distribution Chart */}
      {scoreDistributionData.length > 0 &&
        scoreDistributionData.some((d) => d.count > 0) && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Score Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={scoreDistributionData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="range"
                      className="text-xs"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      className="text-xs"
                      tick={{ fontSize: 12 }}
                      allowDecimals={false}
                    />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--background))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {scoreDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getBarColor(entry.range)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

      {/* Question Analysis */}
      {displayAnalytics && (displayAnalytics.hardestQuestions.length > 0 || displayAnalytics.easiestQuestions.length > 0) && (
        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
          {/* Hardest Questions */}
          {displayAnalytics.hardestQuestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingDown className="size-4 text-red-500" />
                  Hardest Questions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {displayAnalytics.hardestQuestions.slice(0, 5).map((q, idx) => (
                    <div key={q.questionId} className="flex items-start gap-3">
                      <Badge variant="outline" className="shrink-0">
                        {idx + 1}
                      </Badge>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate" title={q.question}>
                          {q.question}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {Math.round(q.successRate)}% correct rate
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Easiest Questions */}
          {displayAnalytics.easiestQuestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="size-4 text-green-500" />
                  Easiest Questions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {displayAnalytics.easiestQuestions.slice(0, 5).map((q, idx) => (
                    <div key={q.questionId} className="flex items-start gap-3">
                      <Badge variant="outline" className="shrink-0">
                        {idx + 1}
                      </Badge>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate" title={q.question}>
                          {q.question}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {Math.round(q.successRate)}% correct rate
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Section Performance */}
      {displayAnalytics && displayAnalytics.sectionAnalysis.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Section Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {displayAnalytics.sectionAnalysis.map((section) => (
                <div key={section.sectionId} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{section.sectionTitle}</p>
                    <p className="text-sm text-muted-foreground">
                      {section.questionsCount} questions
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{Math.round(section.averageScore)}%</p>
                    <p className="text-sm text-muted-foreground">avg score</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Participant Results Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Participant Results</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search participants..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 w-[200px]"
                />
              </div>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[160px] h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="score-desc">Highest Score</SelectItem>
                  <SelectItem value="score-asc">Lowest Score</SelectItem>
                  <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                  <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                  <SelectItem value="time-asc">Fastest</SelectItem>
                  <SelectItem value="time-desc">Slowest</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {!filteredAndSortedParticipants || filteredAndSortedParticipants.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              {displayResults?.length === 0
                ? "No results yet"
                : "No participants match your search"}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rank</TableHead>
                  <TableHead>Participant</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Percentage</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Time Taken</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedParticipants.map((participant, idx) => (
                  <TableRow key={participant.participantId}>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        #{idx + 1}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarImage src={participant.participantImage} />
                          <AvatarFallback>
                            {(participant.participantName || "U").charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="font-medium truncate">{participant.participantName || "Unknown"}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-sm">
                        {participant.totalScore}/{participant.maxPossibleScore}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {Math.round(participant.percentage || 0)}%
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={participant.isCompleted ? "success" : "secondary"}>
                        {participant.isCompleted ? "Completed" : "In Progress"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{formatTime(calculateTotalTime(participant.attempts))}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
