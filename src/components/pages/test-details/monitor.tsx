import { useState, useMemo, useEffect } from "react";
import { useParams } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ChartLineIcon } from "@phosphor-icons/react/dist/csr/ChartLine";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { XCircleIcon } from "@phosphor-icons/react/dist/csr/XCircle";
import { MinusCircleIcon } from "@phosphor-icons/react/dist/csr/MinusCircle";
import { HourglassIcon } from "@phosphor-icons/react/dist/csr/Hourglass";
import { TrendUpIcon } from "@phosphor-icons/react/dist/csr/TrendUp";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { DownloadIcon } from "@phosphor-icons/react/dist/csr/Download";
import { PauseIcon } from "@phosphor-icons/react/dist/csr/Pause";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { StopIcon } from "@phosphor-icons/react/dist/csr/Stop";
import { formatDistanceToNow, format } from "date-fns";
import { cn, parseError } from "@/lib/utils";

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

  // Fetch real-time presence data
  const onlinePresence = useQuery(api.presence.listByRoom, {
    roomId: testId,
  });

  // Create a set of online user IDs for quick lookup
  const onlineUserIds = useMemo(() => {
    if (!onlinePresence) return new Set<string>();
    return new Set(onlinePresence.map((p) => p.userId));
  }, [onlinePresence]);

  // Filter and sort progress grid
  const filteredAndSortedProgressGrid = useMemo(() => {
    if (!questionProgress || questionProgress.grid.length === 0) return null;

    // Calculate stats for each participant
    const gridWithStats = questionProgress.grid.map((participant) => {
      let correctCount = 0;
      let wrongCount = 0;
      let needsReviewCount = 0;
      let unansweredCount = 0;

      participant.sections.forEach((section) => {
        section.questions.forEach((q) => {
          if (q.status === "correct") correctCount++;
          else if (q.status === "wrong") wrongCount++;
          else if (q.status === "needs_review") needsReviewCount++;
          else unansweredCount++;
        });
      });

      const totalQuestions = correctCount + wrongCount + needsReviewCount + unansweredCount;
      const answeredCount = correctCount + wrongCount + needsReviewCount;

      return {
        ...participant,
        stats: {
          correct: correctCount,
          wrong: wrongCount,
          needs_review: needsReviewCount,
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
      {/* Header + Timer */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-medium tracking-tight">Monitor</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Real-time participant tracking
            </p>
          </div>
          {activeTab === "overview" && (
            <Button onClick={handleExport} variant="outline" size="sm" className="rounded-full">
              <DownloadIcon />
              Export CSV
            </Button>
          )}
        </div>

        {/* Timer Widget */}
        {overview?.timer && (
          <TimerWidget
            testId={testId as Id<"test">}
            timer={overview.timer}
          />
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <div className="p-4 rounded-2xl border bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <ChartLineIcon className="size-4 text-blue-500" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">In Progress</span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">
            {overview?.activeCount || 0}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Currently taking test
          </p>
        </div>

        <div className="p-4 rounded-2xl border bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <CheckCircleIcon className="size-4 text-emerald-500" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Completed</span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">
            {overview?.completedCount || 0}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Finished the test
          </p>
        </div>

        <div className="p-4 rounded-2xl border bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <TrendUpIcon className="size-4 text-amber-500" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Avg Progress</span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">
            {overview?.averageProgress || 0}%
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Average completion
          </p>
        </div>

        <div className="p-4 rounded-2xl border bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <ClockIcon className="size-4 text-purple-500" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">Avg Time</span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">
            {overview?.averageTime ? formatTime(overview.averageTime) : "0m"}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Average duration
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="progress">Question Progress</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="rounded-2xl border bg-card overflow-hidden">
            {/* Header with filters */}
            <div className="p-4 border-b">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-medium">Participants</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {filteredParticipants?.length || 0} participants
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 h-8 w-[160px] text-sm rounded-lg"
                    />
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant={filterStatus === "all" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setFilterStatus("all")}
                      className="h-8 text-xs rounded-lg"
                    >
                      All
                    </Button>
                    <Button
                      variant={filterStatus === "active" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setFilterStatus("active")}
                      className="h-8 text-xs rounded-lg"
                    >
                      Active
                    </Button>
                    <Button
                      variant={filterStatus === "completed" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setFilterStatus("completed")}
                      className="h-8 text-xs rounded-lg"
                    >
                      Done
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Participants Table */}
            {!filteredParticipants || filteredParticipants.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground text-sm">
                {participants?.length === 0
                  ? "No participants yet"
                  : "No participants match your filters"}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-4">Participant</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead>Section</TableHead>
                    <TableHead className="text-center">Progress</TableHead>
                    <TableHead className="text-right">Time</TableHead>
                    <TableHead className="pr-4 text-right">Started</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredParticipants.map((participant) => {
                    const isOnline = onlineUserIds.has(participant.participantId);
                    return (
                    <TableRow key={participant.participantId} className="group">
                      <TableCell className="pl-4">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <Avatar className="size-7">
                              <AvatarImage src={participant.image} />
                              <AvatarFallback className="text-xs">
                                {participant.name.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            {isOnline && (
                              <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-green-500 border-2 border-background" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate max-w-[180px]">
                              {participant.name}
                            </div>
                            <div className="text-xs text-muted-foreground truncate max-w-[180px]">
                              {participant.email}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={participant.isCompleted ? "success" : "secondary"}
                          className="text-xs"
                        >
                          {participant.isCompleted ? "Done" : "Active"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {participant.currentSection || "-"}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="text-sm tabular-nums font-medium">
                          {participant.completedSections}/{participant.totalSections}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-sm tabular-nums text-muted-foreground">
                          {formatTime(participant.timeElapsed)}
                        </span>
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <span className="text-xs text-muted-foreground">
                          {participant.startedAt > 0
                            ? formatDistanceToNow(participant.startedAt, {
                              addSuffix: true,
                            })
                            : "-"}
                        </span>
                      </TableCell>
                    </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>

        {/* Question Progress Tab */}
        <TabsContent value="progress">
          {!questionProgress || questionProgress.grid.length === 0 ? (
            <div className="rounded-2xl border bg-card p-12 text-center text-muted-foreground text-sm">
              No participants data available
            </div>
          ) : null}

          {filteredAndSortedProgressGrid && (
            <div className="rounded-2xl border bg-card overflow-hidden">
              {/* Header */}
              <div className="p-4 border-b">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-medium">Question Progress</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Real-time answer tracking
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input
                        placeholder="Search..."
                        value={progressSearch}
                        onChange={(e) => setProgressSearch(e.target.value)}
                        className="pl-9 h-8 w-[160px] text-sm rounded-lg"
                      />
                    </div>
                    <Select value={progressSort} onValueChange={setProgressSort}>
                      <SelectTrigger className="w-[140px] h-8 text-sm rounded-lg">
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
                </div>
              </div>

              {filteredAndSortedProgressGrid.grid.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground text-sm">
                  No participants match your search
                </div>
              ) : (
                <div className="p-4 space-y-4">
                  {/* Legend */}
                  <div className="flex items-center gap-5 text-xs">
                    <div className="flex items-center gap-1.5">
                      <CheckCircleIcon className="size-4 text-emerald-500" weight="fill" />
                      <span className="text-muted-foreground">Correct</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <XCircleIcon className="size-4 text-red-500" weight="fill" />
                      <span className="text-muted-foreground">Wrong</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <HourglassIcon className="size-4 text-amber-500" weight="fill" />
                      <span className="text-muted-foreground">Needs Review</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MinusCircleIcon className="size-4 text-muted-foreground/50" weight="fill" />
                      <span className="text-muted-foreground">Unanswered</span>
                    </div>
                  </div>

                  {filteredAndSortedProgressGrid.sections.length === 1 ? (
                    <QuestionProgressTable
                      section={filteredAndSortedProgressGrid.sections[0]}
                      grid={filteredAndSortedProgressGrid.grid}
                      showRank={filteredAndSortedProgressGrid.showRank}
                    />
                  ) : (
                    <Tabs defaultValue={filteredAndSortedProgressGrid.sections[0].sectionId} className="w-full">
                      <TabsList className="w-full justify-start">
                        {filteredAndSortedProgressGrid.sections.map((section) => (
                          <TabsTrigger key={section.sectionId} value={section.sectionId}>
                            {section.sectionTitle}
                            <Badge variant="secondary" className="ml-1.5 text-[10px] px-1.5 py-0">
                              {section.questions.length}
                            </Badge>
                          </TabsTrigger>
                        ))}
                      </TabsList>
                      {filteredAndSortedProgressGrid.sections.map((section) => (
                        <TabsContent key={section.sectionId} value={section.sectionId}>
                          <QuestionProgressTable
                            section={section}
                            grid={filteredAndSortedProgressGrid.grid}
                            showRank={filteredAndSortedProgressGrid.showRank}
                          />
                        </TabsContent>
                      ))}
                    </Tabs>
                  )}
                </div>
              )}
            </div>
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
        status: "correct" | "wrong" | "needs_review" | "unanswered";
      }>;
    }>;
    rank?: number;
    stats?: {
      correct: number;
      wrong: number;
      needs_review: number;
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
    <div className="rounded-xl border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-muted/30">
              {showRank && (
                <th className="w-14 min-w-[56px] sticky left-0 bg-muted/30 z-10 text-center text-xs font-medium text-muted-foreground py-3 px-2">
                  #
                </th>
              )}
              <th
                className="w-[200px] min-w-[200px] sticky bg-muted/30 z-10 text-left text-xs font-medium text-muted-foreground py-3 px-4"
                style={{ left: showRank ? "56px" : "0" }}
              >
                Participant
              </th>
              <th className="text-center text-xs font-medium text-muted-foreground py-3 px-2 min-w-[60px]">
                Score
              </th>
              {section.questions.map((q, idx) => (
                <th
                  key={q.questionId}
                  className="text-center text-[10px] font-medium text-muted-foreground py-3 px-1 min-w-[32px]"
                >
                  {idx + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {sectionData.map((data, rowIdx) => (
              <tr
                key={data.participant.participantId}
                className={cn(
                  "transition-colors hover:bg-muted/20",
                  rowIdx % 2 === 0 && "bg-muted/5"
                )}
              >
                {showRank && (
                  <td className="w-14 min-w-[56px] sticky left-0 z-10 py-2.5 px-2 text-center bg-inherit">
                    {data.rank && (
                      <span className={cn(
                        "text-xs font-medium tabular-nums",
                        data.rank === 1 && "text-amber-500",
                        data.rank === 2 && "text-zinc-400",
                        data.rank === 3 && "text-amber-700"
                      )}>
                        {data.rank}
                      </span>
                    )}
                  </td>
                )}
                <td
                  className="w-[200px] min-w-[200px] sticky z-10 py-2.5 px-4 bg-inherit"
                  style={{ left: showRank ? "56px" : "0" }}
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar className="size-6 shrink-0">
                      <AvatarImage src={data.participant.image} />
                      <AvatarFallback className="text-[10px] font-medium">
                        {data.participant.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm truncate max-w-[150px]">
                      {data.participant.name}
                    </span>
                  </div>
                </td>
                <td className="text-center py-2.5 px-2">
                  {data.stats && (
                    <span className="text-xs font-medium tabular-nums">
                      {Math.round(data.stats.accuracy)}%
                    </span>
                  )}
                </td>
                {data.questions.map((q) => (
                  <td key={q.questionId} className="py-2.5 px-1">
                    <div className="flex justify-center">
                      {q.status === "correct" && (
                        <CheckCircleIcon className="size-5 text-emerald-500" weight="fill" />
                      )}
                      {q.status === "wrong" && (
                        <XCircleIcon className="size-5 text-red-500" weight="fill" />
                      )}
                      {q.status === "needs_review" && (
                        <HourglassIcon className="size-5 text-amber-500" weight="fill" />
                      )}
                      {q.status === "unanswered" && (
                        <MinusCircleIcon className="size-5 text-muted-foreground/30" weight="fill" />
                      )}
                    </div>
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

// Timer Widget Component
function TimerWidget({
  testId,
  timer,
}: {
  testId: Id<"test">;
  timer: {
    status: "not_started" | "running" | "paused" | "finished";
    isPublished: boolean;
    scheduledStartAt?: number;
    scheduledEndAt?: number;
    pausedAt?: number;
    totalPausedDuration: number;
    finishedAt?: number;
  };
}) {
  const [now, setNow] = useState(Date.now());
  const [showStopDialog, setShowStopDialog] = useState(false);
  const [showExtendPopover, setShowExtendPopover] = useState(false);
  const [customEndTime, setCustomEndTime] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pauseTest = useMutation(api.organizer.test.pauseTest);
  const resumeTest = useMutation(api.organizer.test.resumeTest);
  const extendTestTime = useMutation(api.organizer.test.extendTestTime);
  const stopTest = useMutation(api.organizer.test.stopTest);

  // Update time every second
  useEffect(() => {
    if (timer.status === "running" || timer.status === "not_started") {
      setNow(Date.now()); // Immediately sync
      const interval = setInterval(() => {
        setNow(Date.now());
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer.status]);

  // Calculate elapsed time
  const elapsed = useMemo(() => {
    if (!timer.scheduledStartAt) return 0;
    if (timer.status === "paused" && timer.pausedAt) {
      return timer.pausedAt - timer.scheduledStartAt - timer.totalPausedDuration;
    }
    if (timer.status === "finished" && timer.finishedAt) {
      return timer.finishedAt - timer.scheduledStartAt - timer.totalPausedDuration;
    }
    return now - timer.scheduledStartAt - timer.totalPausedDuration;
  }, [now, timer]);

  // Calculate remaining time
  const remaining = useMemo(() => {
    if (!timer.scheduledEndAt) return null;
    if (timer.status === "paused" && timer.pausedAt) {
      return timer.scheduledEndAt - timer.pausedAt;
    }
    if (timer.status === "finished") return 0;
    return Math.max(0, timer.scheduledEndAt - now);
  }, [now, timer]);

  // Format time
  const formatTimer = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes.toString().padStart(2, "0")}m ${seconds.toString().padStart(2, "0")}s`;
    }
    return `${minutes}m ${seconds.toString().padStart(2, "0")}s`;
  };

  const handlePause = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await pauseTest({ testId });
    } catch (err) {
      setError(parseError(err, "Failed to pause test").message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResume = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await resumeTest({ testId });
    } catch (err) {
      setError(parseError(err, "Failed to resume test").message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExtend = async (minutes: number) => {
    setIsLoading(true);
    setError(null);
    try {
      await extendTestTime({ testId, additionalMinutes: minutes });
    } catch (err) {
      setError(parseError(err, "Failed to extend test").message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetEndTime = async () => {
    if (!customEndTime) return;
    setIsLoading(true);
    setError(null);
    try {
      const newEndTime = new Date(customEndTime).getTime();
      await extendTestTime({ testId, newEndTime });
      setShowExtendPopover(false);
      setCustomEndTime("");
    } catch (err) {
      setError(parseError(err, "Failed to set end time").message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStop = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await stopTest({ testId, reason: "Manually stopped by organizer" });
      setShowStopDialog(false);
    } catch (err) {
      setError(parseError(err, "Failed to stop test").message);
    } finally {
      setIsLoading(false);
    }
  };

  const statusConfig = {
    not_started: { label: "Not Started", color: "bg-zinc-500", textColor: "text-zinc-500" },
    running: { label: "Running", color: "bg-emerald-500", textColor: "text-emerald-500" },
    paused: { label: "Paused", color: "bg-amber-500", textColor: "text-amber-500" },
    finished: { label: "Finished", color: "bg-zinc-400", textColor: "text-zinc-400" },
  };

  const status = statusConfig[timer.status];
  const canControl = timer.status === "running" || timer.status === "paused";
  const hasScheduledEnd = !!timer.scheduledEndAt;
  const canExtend = timer.status !== "finished" && timer.isPublished && hasScheduledEnd;

  return (
    <>
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="p-3 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          {/* Left: Status indicator */}
          <div className="flex items-center gap-2 shrink-0">
            <div className={cn(
              "size-2 rounded-full",
              status.color,
              timer.status === "running" && "animate-pulse"
            )} />
            <span className={cn("text-sm font-medium", status.textColor)}>
              {status.label}
            </span>
            {timer.scheduledEndAt && timer.status !== "finished" && (
              <span className="text-xs text-muted-foreground hidden sm:inline">
                · Ends {format(timer.scheduledEndAt, "h:mm a")}
              </span>
            )}
          </div>

          {/* Right section: Timer + Controls */}
          <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-5 flex-1">
            {/* Timer values */}
            <div className="flex items-center gap-4">
              {timer.status === "not_started" && timer.scheduledStartAt ? (
                // Show countdown to start
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">Starts in</span>
                  <span className="font-mono text-sm font-semibold tabular-nums">
                    {timer.scheduledStartAt > now
                      ? formatTimer(timer.scheduledStartAt - now)
                      : "Starting soon..."}
                  </span>
                </div>
              ) : timer.status !== "not_started" ? (
                // Show elapsed and remaining for running/paused/finished
                <>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">Elapsed</span>
                    <span className="font-mono text-sm font-semibold tabular-nums">
                      {timer.scheduledStartAt ? formatTimer(Math.max(0, elapsed)) : "--:--"}
                    </span>
                  </div>
                  {remaining !== null && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-muted-foreground">Remaining</span>
                      <span className={cn(
                        "font-mono text-sm font-semibold tabular-nums",
                        remaining < 5 * 60 * 1000 && timer.status === "running" && "text-red-500"
                      )}>
                        {formatTimer(remaining)}
                      </span>
                    </div>
                  )}
                </>
              ) : null}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Extend time dropdown */}
              {canExtend && (
                <Popover open={showExtendPopover} onOpenChange={setShowExtendPopover}>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="sm" className="rounded-lg text-xs h-8 px-2.5">
                      <ClockIcon className="size-3.5 mr-1" />
                      Extend
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-48 p-2" align="end">
                    <div className="space-y-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => { handleExtend(5); setShowExtendPopover(false); }}
                        disabled={isLoading}
                        className="w-full justify-start h-8 text-xs"
                      >
                        +5 minutes
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => { handleExtend(10); setShowExtendPopover(false); }}
                        disabled={isLoading}
                        className="w-full justify-start h-8 text-xs"
                      >
                        +10 minutes
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => { handleExtend(15); setShowExtendPopover(false); }}
                        disabled={isLoading}
                        className="w-full justify-start h-8 text-xs"
                      >
                        +15 minutes
                      </Button>
                      <div className="border-t border my-1.5" />
                      <div className="px-2 py-1.5 space-y-2">
                        <div className="text-xs text-muted-foreground">Custom time</div>
                        <Input
                          type="datetime-local"
                          value={customEndTime}
                          onChange={(e) => setCustomEndTime(e.target.value)}
                          min={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
                          className="h-8 text-xs"
                        />
                        <Button
                          size="sm"
                          onClick={handleSetEndTime}
                          disabled={!customEndTime || isLoading}
                          className="w-full h-7 text-xs"
                        >
                          Apply
                        </Button>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              )}

              {/* Pause/Resume */}
              {canControl && (
                timer.status === "paused" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleResume}
                    disabled={isLoading}
                    className="rounded-lg h-8 w-24"
                  >
                    <PlayIcon className="size-3.5 mr-1" />
                    Resume
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePause}
                    disabled={isLoading}
                    className="rounded-lg h-8 w-24"
                  >
                    <PauseIcon className="size-3.5 mr-1" />
                    Pause
                  </Button>
                )
              )}

              {/* Stop Button */}
              {canControl && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowStopDialog(true)}
                  disabled={isLoading}
                  className="rounded-lg h-8 px-3 text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <StopIcon className="size-3.5 mr-1" />
                  Stop
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="px-3 pb-3 -mt-1 text-xs text-destructive">
            {error}
          </div>
        )}
      </div>

      {/* Stop Confirmation Dialog */}
      <AlertDialog open={showStopDialog} onOpenChange={setShowStopDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Stop Test?</AlertDialogTitle>
            <AlertDialogDescription>
              This will immediately end the test for all participants. They will no longer be able to submit answers. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleStop}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Stop Test
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
