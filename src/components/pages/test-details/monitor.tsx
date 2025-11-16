import { useState, useMemo } from "react";
import { useParams } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChartLineIcon } from "@phosphor-icons/react/dist/csr/ChartLine";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { TrendUpIcon } from "@phosphor-icons/react/dist/csr/TrendUp";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { DownloadIcon } from "@phosphor-icons/react/dist/csr/Download";
import { CircleIcon } from "@phosphor-icons/react/dist/csr/Circle";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

export default function MonitorPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  // Progress tab filters
  const [progressSearch, setProgressSearch] = useState("");
  const [progressSort, setProgressSort] = useState("name-asc");

  // Fetch monitoring data
  const overview = useQuery(api.organizer.testMonitoring.getMonitoringOverview, {
    testId: testId as Id<"test">,
  });

  const participants = useQuery(api.organizer.testMonitoring.getActiveParticipants, {
    testId: testId as Id<"test">,
  });

  const questionProgress = useQuery(api.organizer.testMonitoring.getQuestionProgress, {
    testId: testId as Id<"test">,
  });

  // Filter and sort progress grid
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
        case "email-asc":
          return a.participant.email.localeCompare(b.participant.email);
        case "email-desc":
          return b.participant.email.localeCompare(a.participant.email);
        case "correct-desc":
          return b.stats.correct - a.stats.correct;
        case "correct-asc":
          return a.stats.correct - b.stats.correct;
        case "wrong-desc":
          return b.stats.wrong - a.stats.wrong;
        case "wrong-asc":
          return a.stats.wrong - b.stats.wrong;
        case "accuracy-desc":
          return b.stats.accuracy - a.stats.accuracy;
        case "accuracy-asc":
          return a.stats.accuracy - b.stats.accuracy;
        case "progress-desc":
          return b.stats.answered - a.stats.answered;
        case "progress-asc":
          return a.stats.answered - b.stats.answered;
        default:
          return 0;
      }
    });

    // Add rank for performance-based sorts
    const showRank = progressSort.includes("correct") ||
                     progressSort.includes("wrong") ||
                     progressSort.includes("accuracy") ||
                     progressSort.includes("progress");

    const gridWithRanks = filtered.map((p, idx) => ({
      ...p,
      rank: showRank ? idx + 1 : undefined,
    }));

    return {
      sections: questionProgress.sections,
      grid: gridWithRanks,
      showRank,
    };
  }, [questionProgress, progressSearch, progressSort]);

  // Filter and search participants
  const filteredParticipants = useMemo(() => {
    if (!participants) return [];

    let result = [...participants];

    // Apply status filter
    if (filterStatus === "active") {
      result = result.filter((p) => !p.isCompleted);
    } else if (filterStatus === "completed") {
      result = result.filter((p) => p.isCompleted);
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.email.toLowerCase().includes(query)
      );
    }

    return result;
  }, [participants, filterStatus, searchQuery]);

  // Format time elapsed
  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    if (minutes > 0) {
      return `${minutes}m`;
    }
    return `${seconds}s`;
  };

  // Export to CSV
  const handleExport = () => {
    const exportData = filteredParticipants || [];
    if (exportData.length === 0) {
      return;
    }

    const headers = ["Name", "Email", "Status", "Current Section", "Progress", "Time Elapsed"];
    const rows = exportData.map((p) => [
      p.name,
      p.email,
      p.isCompleted ? "Completed" : "Active",
      p.currentSection || "N/A",
      `${p.completedSections}/${p.totalSections}`,
      formatTime(p.timeElapsed),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `test-monitor-${Date.now()}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-medium tracking-tight">Test Monitor</h2>
        </div>
        {activeTab === "overview" && (
          <Button onClick={handleExport} variant="outline" size="sm">
            <DownloadIcon className="size-4 mr-2" />
            Export CSV
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-secondary border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <ChartLineIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.activeCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              Currently taking test
            </p>
          </CardContent>
        </Card>

        <Card className="bg-secondary border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircleIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.completedCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              Finished the test
            </p>
          </CardContent>
        </Card>

        <Card className="bg-secondary border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Progress</CardTitle>
            <TrendUpIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.averageProgress || 0}%</div>
            <p className="text-xs text-muted-foreground">
              Average completion
            </p>
          </CardContent>
        </Card>

        <Card className="bg-secondary border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Time</CardTitle>
            <UsersIcon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {overview?.averageTime ? formatTime(overview.averageTime) : "0m"}
            </div>
            <p className="text-xs text-muted-foreground">
              Average duration
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="progress">Question Progress</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          {/* Filters and Search */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterStatus === "all" ? "default" : "outline"}
                onClick={() => setFilterStatus("all")}
              >
                All
              </Button>
              <Button
                variant={filterStatus === "active" ? "default" : "outline"}
                onClick={() => setFilterStatus("active")}
              >
                In Progress
              </Button>
              <Button
                variant={filterStatus === "completed" ? "default" : "outline"}
                onClick={() => setFilterStatus("completed")}
              >
                Completed
              </Button>
            </div>
          </div>

          {/* Participants Table */}
          <Card>
            <CardContent className="p-0">
              {!filteredParticipants || filteredParticipants.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  {participants?.length === 0
                    ? "No participants yet"
                    : "No participants match your filters"}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-4">Participant</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Current Section</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead className="pr-4">Started</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredParticipants.map((participant) => (
                      <TableRow key={participant.participantId}>
                        <TableCell className="pl-4">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <Avatar className="size-8">
                                <AvatarImage src={participant.image} />
                                <AvatarFallback>
                                  {participant.name.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              {participant.isInProgress && (
                                <CircleIcon
                                  className="absolute -bottom-0.5 -right-0.5 size-3 fill-blue-500 stroke-background"
                                  strokeWidth={2}
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="font-medium truncate">{participant.name}</div>
                              <div className="text-xs text-muted-foreground truncate">
                                {participant.email}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={participant.isCompleted ? "success" : "secondary"}
                          >
                            {participant.isCompleted ? "Completed" : "In Progress"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {participant.currentSection || "-"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {participant.completedSections}/{participant.totalSections}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {formatTime(participant.timeElapsed)}
                          </span>
                        </TableCell>
                        <TableCell className="pr-4">
                          <span className="text-xs text-muted-foreground">
                            {participant.startedAt > 0
                              ? formatDistanceToNow(participant.startedAt, {
                                  addSuffix: true,
                                })
                              : "-"}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Question Progress Tab */}
        <TabsContent value="progress" className="space-y-4 mt-4">
          {!questionProgress || questionProgress.grid.length === 0 ? (
            <Card>
              <CardContent className="p-8">
                <div className="text-center text-muted-foreground">
                  No participants data available
                </div>
              </CardContent>
            </Card>
          ) : null}

          {filteredAndSortedProgressGrid && (
            <>
              {/* Search and Sort Controls */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or email..."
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
                    <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                    <SelectItem value="correct-desc">Best Performance</SelectItem>
                    <SelectItem value="correct-asc">Worst Performance</SelectItem>
                    <SelectItem value="progress-desc">Most Progress</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {filteredAndSortedProgressGrid.grid.length === 0 ? (
                <Card>
                  <CardContent className="p-8">
                    <div className="text-center text-muted-foreground">
                      No participants match your search
                    </div>
                  </CardContent>
                </Card>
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

                  <Card>
                    <CardContent className="p-6">
                      {filteredAndSortedProgressGrid.sections.length === 1 ? (
                        // Single section - no tabs
                        <QuestionProgressTable
                          section={filteredAndSortedProgressGrid.sections[0]}
                          grid={filteredAndSortedProgressGrid.grid}
                          showRank={filteredAndSortedProgressGrid.showRank}
                        />
                      ) : (
                        // Multiple sections - with tabs
                        <Tabs defaultValue={filteredAndSortedProgressGrid.sections[0].sectionId} className="w-full">
                          <TabsList className="w-full justify-start">
                            {filteredAndSortedProgressGrid.sections.map((section) => (
                              <TabsTrigger key={section.sectionId} value={section.sectionId}>
                                {section.sectionTitle}
                                <span className="ml-2 text-xs text-muted-foreground">
                                  ({section.questions.length})
                                </span>
                              </TabsTrigger>
                            ))}
                          </TabsList>
                          {filteredAndSortedProgressGrid.sections.map((section) => (
                            <TabsContent key={section.sectionId} value={section.sectionId} className="mt-4">
                              <QuestionProgressTable
                                section={section}
                                grid={filteredAndSortedProgressGrid.grid}
                                showRank={filteredAndSortedProgressGrid.showRank}
                              />
                            </TabsContent>
                          ))}
                        </Tabs>
                      )}
                    </CardContent>
                  </Card>
                </>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Question Progress Table Component
function QuestionProgressTable({
  section,
  grid,
  showRank,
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
    rank?: number;
    stats?: {
      correct: number;
      wrong: number;
      unanswered: number;
      total: number;
      answered: number;
      accuracy: number;
    };
  }>;
  showRank?: boolean;
}) {
  // Get questions for this section from grid
  const sectionData = grid.map((participantData) => {
    const sectionAnswers = participantData.sections.find(
      (s) => s.sectionId === section.sectionId
    );
    return {
      participant: participantData.participant,
      questions: sectionAnswers?.questions || [],
      rank: participantData.rank,
      stats: participantData.stats,
    };
  });

  return (
    <div className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <colgroup>
            {showRank && <col className="w-16" />}
            <col className="w-[200px]" />
            {section.questions.map((q) => (
              <col key={q.questionId} className="w-10" />
            ))}
          </colgroup>
          <thead>
            <tr>
              {showRank && (
                <th className="sticky left-0 bg-background z-10 text-left font-medium text-sm py-2 pr-2">
                  Rank
                </th>
              )}
              <th className="sticky left-0 bg-background z-10 text-left font-medium text-sm py-2 pr-2" style={{ left: showRank ? "64px" : "0" }}>
                Participant
              </th>
              {section.questions.map((q, idx) => (
                <th key={q.questionId} className="text-center text-xs font-medium text-muted-foreground py-2 px-1">
                  Q{idx + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sectionData.map((data) => (
              <tr key={data.participant.participantId}>
                {showRank && (
                  <td className="sticky left-0 bg-background z-10 py-2 pr-2">
                    {data.rank && (
                      <Badge variant="outline" className="font-mono text-xs">
                        #{data.rank}
                      </Badge>
                    )}
                  </td>
                )}
                <td className="sticky bg-background z-10 py-2 pr-2" style={{ left: showRank ? "64px" : "0" }}>
                  <div className="flex items-center gap-2">
                    <Avatar className="size-6 shrink-0">
                      <AvatarImage src={data.participant.image} />
                      <AvatarFallback className="text-xs">
                        {data.participant.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm truncate">{data.participant.name}</div>
                      {showRank && data.stats && (
                        <div className="text-xs text-muted-foreground">
                          {data.stats.correct}/{data.stats.total} ({Math.round(data.stats.accuracy)}%)
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                {data.questions.map((q) => (
                  <td key={q.questionId} className="p-1">
                    <div
                      className={cn(
                        "size-8 rounded border mx-auto",
                        q.status === "correct" && "bg-green-100 border-green-300 dark:bg-green-950 dark:border-green-800",
                        q.status === "wrong" && "bg-red-100 border-red-300 dark:bg-red-950 dark:border-red-800",
                        q.status === "unanswered" && "bg-secondary border-secondary"
                      )}
                      title={q.status}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
