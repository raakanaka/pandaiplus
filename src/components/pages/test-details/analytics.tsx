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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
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
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { TrophyIcon } from "@phosphor-icons/react/dist/csr/Trophy";
import { TargetIcon } from "@phosphor-icons/react/dist/csr/Target";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { DownloadIcon } from "@phosphor-icons/react/dist/csr/Download";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { TrendUpIcon } from "@phosphor-icons/react/dist/csr/TrendUp";
import { TrendDownIcon } from "@phosphor-icons/react/dist/csr/TrendDown";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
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
import { cn } from "@/lib/utils";

export default function AnalyticsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("score-desc");

  // Question progress filters
  const [progressSearch, setProgressSearch] = useState("");
  const [progressSort, setProgressSort] = useState("score-desc");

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

  const questionProgress = useQuery(api.organizer.testMonitoring.getQuestionProgress, {
    testId: testId as Id<"test">,
  });

  // Filter and sort participants
  const filteredAndSortedParticipants = useMemo(() => {
    if (!resultsWithScores) return [];

    let result = [...resultsWithScores];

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
  }, [resultsWithScores, searchQuery, sortBy]);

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
    if (!analytics?.scoreDistribution) return [];

    return [
      { range: "0-20%", count: analytics.scoreDistribution["0-20"] || 0 },
      { range: "20-40%", count: analytics.scoreDistribution["20-40"] || 0 },
      { range: "40-60%", count: analytics.scoreDistribution["40-60"] || 0 },
      { range: "60-80%", count: analytics.scoreDistribution["60-80"] || 0 },
      { range: "80-100%", count: analytics.scoreDistribution["80-100"] || 0 },
    ];
  }, [analytics]);

  // Color for score distribution bars
  const getBarColor = (range: string) => {
    if (range === "0-20%") return "#ef4444"; // red
    if (range === "20-40%") return "#f97316"; // orange
    if (range === "40-60%") return "#eab308"; // yellow
    if (range === "60-80%") return "#84cc16"; // lime
    return "#22c55e"; // green
  };

  // Filter and sort question progress grid
  const filteredAndSortedProgressGrid = useMemo(() => {
    if (!questionProgress || questionProgress.grid.length === 0) return null;

    // Calculate stats for each participant
    const gridWithStats = questionProgress.grid.map((participant) => {
      let correctCount = 0;
      let wrongCount = 0;
      let unansweredCount = 0;

      participant.sections.forEach((section) => {
        section.questions.forEach((q) => {
          if (q.status === "correct") correctCount++;
          else if (q.status === "wrong") wrongCount++;
          else unansweredCount++;
        });
      });

      const totalQuestions = correctCount + wrongCount + unansweredCount;
      const answeredCount = correctCount + wrongCount;

      return {
        ...participant,
        stats: {
          correct: correctCount,
          wrong: wrongCount,
          unanswered: unansweredCount,
          total: totalQuestions,
          answered: answeredCount,
          accuracy: answeredCount > 0 ? (correctCount / answeredCount) * 100 : 0,
          score: totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0,
        },
      };
    });

    // Apply search filter
    let filtered = [...gridWithStats];
    if (progressSearch.trim()) {
      const query = progressSearch.toLowerCase().trim();
      filtered = filtered.filter(
        (p) =>
          p.participant.name.toLowerCase().includes(query) ||
          p.participant.email.toLowerCase().includes(query)
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (progressSort) {
        case "name-asc":
          return a.participant.name.localeCompare(b.participant.name);
        case "name-desc":
          return b.participant.name.localeCompare(a.participant.name);
        case "score-desc":
          return b.stats.score - a.stats.score;
        case "score-asc":
          return a.stats.score - b.stats.score;
        case "correct-desc":
          return b.stats.correct - a.stats.correct;
        case "correct-asc":
          return a.stats.correct - b.stats.correct;
        default:
          return 0;
      }
    });

    return {
      sections: questionProgress.sections,
      grid: filtered,
    };
  }, [questionProgress, progressSearch, progressSort]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-medium tracking-tight">Test Results</h2>
          <p className="text-muted-foreground mt-1">
            Comprehensive analytics and participant performance
          </p>
        </div>
        <Button onClick={handleExport} variant="outline" size="sm">
          <DownloadIcon className="size-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Overview Stats Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
            <UsersIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.overview.totalParticipants || 0}</div>
            <p className="text-xs text-muted-foreground">
              {progress?.submissions || 0} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <TrophyIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics?.overview.averageScore ? `${Math.round(analytics.overview.averageScore)}%` : "-"}
            </div>
            <p className="text-xs text-muted-foreground">
              Median: {analytics?.overview.medianScore ? `${Math.round(analytics.overview.medianScore)}%` : "-"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <TargetIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {progress?.completitionRate ? `${Math.round(progress.completitionRate)}%` : "-"}
            </div>
            <p className="text-xs text-muted-foreground">
              {progress?.submissions || 0} of {analytics?.overview.totalParticipants || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Time</CardTitle>
            <ClockIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatTime(progress?.averageTime)}</div>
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
      {analytics && (analytics.hardestQuestions.length > 0 || analytics.easiestQuestions.length > 0) && (
        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
          {/* Hardest Questions */}
          {analytics.hardestQuestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendDownIcon className="size-4 text-red-500" />
                  Hardest Questions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.hardestQuestions.slice(0, 5).map((q, idx) => (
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
          {analytics.easiestQuestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendUpIcon className="size-4 text-green-500" />
                  Easiest Questions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.easiestQuestions.slice(0, 5).map((q, idx) => (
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
      {analytics && analytics.sectionAnalysis.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Section Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.sectionAnalysis.map((section) => (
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
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="MagnifyingGlass participants..."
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
              {resultsWithScores?.length === 0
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

      {/* Question Progress Grid */}
      {filteredAndSortedProgressGrid && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Question-by-Question Progress</CardTitle>
            <p className="text-sm text-muted-foreground">
              Detailed breakdown of each participant's answers
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* MagnifyingGlass and Sort Controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="MagnifyingGlass by name or email..."
                  value={progressSearch}
                  onChange={(e) => setProgressSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={progressSort} onValueChange={setProgressSort}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder="Sort by..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="score-desc">Highest Score</SelectItem>
                  <SelectItem value="score-asc">Lowest Score</SelectItem>
                  <SelectItem value="correct-desc">Most Correct</SelectItem>
                  <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {filteredAndSortedProgressGrid.grid.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No participants match your search
              </div>
            ) : (
              <>
                {/* Legend */}
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-8 rounded border bg-green-100 border-green-300 dark:bg-green-950 dark:border-green-800" />
                    <span className="text-muted-foreground">Correct</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-8 rounded border bg-red-100 border-red-300 dark:bg-red-950 dark:border-red-800" />
                    <span className="text-muted-foreground">Wrong</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-8 rounded border bg-secondary border-secondary" />
                    <span className="text-muted-foreground">Unanswered</span>
                  </div>
                </div>

                {/* Grid */}
                <div className="space-y-6">
                  {filteredAndSortedProgressGrid.sections.map((section) => (
                    <QuestionSection
                      key={section.sectionId}
                      section={section}
                      grid={filteredAndSortedProgressGrid.grid}
                      showSectionHeader={filteredAndSortedProgressGrid.sections.length > 1}
                    />
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Question Section Component with Collapsible
function QuestionSection({
  section,
  grid,
  showSectionHeader,
}: {
  section: {
    sectionId: string;
    sectionTitle: string;
    questions: { questionId: string; questionNumber: number }[];
  };
  grid: Array<{
    participant: {
      participantId: string;
      name: string;
      email: string;
      image?: string;
    };
    sections: Array<{
      sectionId: string;
      questions: Array<{
        questionId: string;
        status: "correct" | "wrong" | "unanswered";
      }>;
    }>;
    stats?: {
      correct: number;
      wrong: number;
      unanswered: number;
      total: number;
      answered: number;
      accuracy: number;
      score: number;
    };
  }>;
  showSectionHeader: boolean;
}) {
  const [isOpen, setIsOpen] = useState(true);

  // Get questions for this section from grid
  const sectionData = grid.map((participantData) => {
    const sectionAnswers = participantData.sections.find(
      (s) => s.sectionId === section.sectionId
    );
    return {
      participant: participantData.participant,
      questions: sectionAnswers?.questions || [],
      stats: participantData.stats,
    };
  });

  if (!showSectionHeader) {
    // Single section - no collapsible
    return (
      <div className="space-y-3">
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="grid gap-2" style={{ gridTemplateColumns: "auto 1fr" }}>
              {/* Header Row */}
              <div className="sticky left-0 bg-background z-10 font-medium text-sm py-2">
                Participant
              </div>
              <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${section.questions.length}, minmax(32px, 1fr))` }}>
                {section.questions.map((q, idx) => (
                  <div key={q.questionId} className="text-center text-xs font-medium text-muted-foreground py-2">
                    Q{idx + 1}
                  </div>
                ))}
              </div>

              {/* Participant Rows */}
              {sectionData.map((data) => (
                <>
                  <div key={`${data.participant.participantId}-name`} className="sticky left-0 bg-background z-10 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar className="size-6 shrink-0">
                        <AvatarImage src={data.participant.image} />
                        <AvatarFallback className="text-xs">
                          {data.participant.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="text-sm truncate">{data.participant.name}</div>
                        {data.stats && (
                          <div className="text-xs text-muted-foreground">
                            {data.stats.correct}/{data.stats.total} ({Math.round(data.stats.score)}%)
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div
                    key={`${data.participant.participantId}-grid`}
                    className="grid gap-1"
                    style={{ gridTemplateColumns: `repeat(${section.questions.length}, minmax(32px, 1fr))` }}
                  >
                    {data.questions.map((q) => (
                      <div
                        key={q.questionId}
                        className={cn(
                          "h-8 rounded border",
                          q.status === "correct" && "bg-green-100 border-green-300 dark:bg-green-950 dark:border-green-800",
                          q.status === "wrong" && "bg-red-100 border-red-300 dark:bg-red-950 dark:border-red-800",
                          q.status === "unanswered" && "bg-secondary border-secondary"
                        )}
                        title={q.status}
                      />
                    ))}
                  </div>
                </>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Multiple sections - with collapsible
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="flex items-center justify-between">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-2 p-0 h-auto hover:bg-transparent">
            {isOpen ? <CaretDownIcon className="size-4" /> : <CaretRightIcon className="size-4" />}
            <h3 className="font-semibold">{section.sectionTitle}</h3>
            <span className="text-sm text-muted-foreground">
              ({section.questions.length} {section.questions.length === 1 ? "question" : "questions"})
            </span>
          </Button>
        </CollapsibleTrigger>
      </div>

      <CollapsibleContent className="mt-3">
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="grid gap-2" style={{ gridTemplateColumns: "auto 1fr" }}>
              {/* Header Row */}
              <div className="sticky left-0 bg-background z-10 font-medium text-sm py-2">
                Participant
              </div>
              <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${section.questions.length}, minmax(32px, 1fr))` }}>
                {section.questions.map((q, idx) => (
                  <div key={q.questionId} className="text-center text-xs font-medium text-muted-foreground py-2">
                    Q{idx + 1}
                  </div>
                ))}
              </div>

              {/* Participant Rows */}
              {sectionData.map((data) => (
                <>
                  <div key={`${data.participant.participantId}-name`} className="sticky left-0 bg-background z-10 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar className="size-6 shrink-0">
                        <AvatarImage src={data.participant.image} />
                        <AvatarFallback className="text-xs">
                          {data.participant.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="text-sm truncate">{data.participant.name}</div>
                        {data.stats && (
                          <div className="text-xs text-muted-foreground">
                            {data.stats.correct}/{data.stats.total} ({Math.round(data.stats.score)}%)
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div
                    key={`${data.participant.participantId}-grid`}
                    className="grid gap-1"
                    style={{ gridTemplateColumns: `repeat(${section.questions.length}, minmax(32px, 1fr))` }}
                  >
                    {data.questions.map((q) => (
                      <div
                        key={q.questionId}
                        className={cn(
                          "h-8 rounded border",
                          q.status === "correct" && "bg-green-100 border-green-300 dark:bg-green-950 dark:border-green-800",
                          q.status === "wrong" && "bg-red-100 border-red-300 dark:bg-red-950 dark:border-red-800",
                          q.status === "unanswered" && "bg-secondary border-secondary"
                        )}
                        title={q.status}
                      />
                    ))}
                  </div>
                </>
              ))}
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
