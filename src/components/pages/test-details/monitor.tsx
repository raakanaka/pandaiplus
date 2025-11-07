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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Activity,
  Users,
  CheckCircle2,
  TrendingUp,
  Search,
  Download,
  Circle,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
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
          <h2 className="text-2xl font-semibold tracking-tight">Test Monitor</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time monitoring of participants
          </p>
        </div>
        {activeTab === "overview" && (
          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="size-4 mr-2" />
            Export CSV
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Now</CardTitle>
            <Activity className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.activeCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              Online participants
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.completedCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              Finished the test
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Progress</CardTitle>
            <TrendingUp className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.averageProgress || 0}%</div>
            <p className="text-xs text-muted-foreground">
              Average completion
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Time</CardTitle>
            <Users className="size-4 text-muted-foreground" />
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

      {/* Section Distribution - Only show when multiple sections */}
      {overview && overview.sectionDistribution.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Section Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {overview.sectionDistribution.map((section) => (
                <Badge key={section.sectionId} variant="secondary" className="text-sm">
                  {section.sectionTitle}: {section.participantCount}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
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
                size="sm"
                onClick={() => setFilterStatus("all")}
              >
                All
              </Button>
              <Button
                variant={filterStatus === "active" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterStatus("active")}
              >
                Active
              </Button>
              <Button
                variant={filterStatus === "completed" ? "default" : "outline"}
                size="sm"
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
                      <TableHead>Participant</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Current Section</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Last Active</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredParticipants.map((participant) => (
                      <TableRow key={participant.participantId}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <Avatar className="size-8">
                                <AvatarImage src={participant.image} />
                                <AvatarFallback>
                                  {participant.name.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              {participant.isOnline && (
                                <Circle
                                  className="absolute -bottom-0.5 -right-0.5 size-3 fill-green-500 stroke-background"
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
                            {participant.isCompleted ? "Completed" : "Active"}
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
                        <TableCell>
                          <span className="text-xs text-muted-foreground">
                            {participant.lastActive > 0
                              ? formatDistanceToNow(participant.lastActive, {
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
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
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
                      <div className="space-y-6">
                        {filteredAndSortedProgressGrid.sections.map((section) => (
                          <QuestionSection
                            key={section.sectionId}
                            section={section}
                            grid={filteredAndSortedProgressGrid.grid}
                            showSectionHeader={filteredAndSortedProgressGrid.sections.length > 1}
                            showRank={filteredAndSortedProgressGrid.showRank}
                          />
                        ))}
                      </div>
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

// Question Section Component with Collapsible
function QuestionSection({
  section,
  grid,
  showSectionHeader,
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
  showSectionHeader: boolean;
  showRank?: boolean;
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
      rank: participantData.rank,
      stats: participantData.stats,
    };
  });

  if (!showSectionHeader) {
    // Single section - no collapsible
    return (
      <div className="space-y-3">
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="grid gap-2" style={{ gridTemplateColumns: showRank ? "auto auto 1fr" : "auto 1fr" }}>
              {/* Header Row */}
              {showRank && (
                <div className="sticky left-0 bg-background z-10 font-medium text-sm py-2">
                  Rank
                </div>
              )}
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
                  {showRank && data.rank && (
                    <div key={`${data.participant.participantId}-rank`} className="sticky left-0 bg-background z-10 py-2 flex items-center">
                      <Badge variant="outline" className="font-mono text-xs">
                        #{data.rank}
                      </Badge>
                    </div>
                  )}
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
                        {showRank && data.stats && (
                          <div className="text-xs text-muted-foreground">
                            {data.stats.correct}/{data.stats.total} ({Math.round(data.stats.accuracy)}%)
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
            {isOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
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
            <div className="grid gap-2" style={{ gridTemplateColumns: showRank ? "auto auto 1fr" : "auto 1fr" }}>
              {/* Header Row */}
              {showRank && (
                <div className="sticky left-0 bg-background z-10 font-medium text-sm py-2">
                  Rank
                </div>
              )}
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
                  {showRank && data.rank && (
                    <div key={`${data.participant.participantId}-rank`} className="sticky left-0 bg-background z-10 py-2 flex items-center">
                      <Badge variant="outline" className="font-mono text-xs">
                        #{data.rank}
                      </Badge>
                    </div>
                  )}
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
                        {showRank && data.stats && (
                          <div className="text-xs text-muted-foreground">
                            {data.stats.correct}/{data.stats.total} ({Math.round(data.stats.accuracy)}%)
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
