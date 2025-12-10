import { useState, useMemo } from "react";
import { useParams, Link } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { XCircleIcon } from "@phosphor-icons/react/dist/csr/XCircle";
import { MinusCircleIcon } from "@phosphor-icons/react/dist/csr/MinusCircle";
import { HourglassIcon } from "@phosphor-icons/react/dist/csr/Hourglass";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { cn, getErrorMessage } from "@/lib/utils";

export default function ResultsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const [activeView, setActiveView] = useState<"leaderboard" | "breakdown">("leaderboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("score-desc");

  // Question progress filters
  const [progressSearch, setProgressSearch] = useState("");
  const [progressSort, setProgressSort] = useState("score-desc");

  // Fetch analytics data
  const analytics = useQuery(
    api.organizer.testResult.getComprehensiveAnalytics,
    {
      testId: testId as Id<"test">,
    }
  );

  const resultsWithScores = useQuery(
    api.organizer.testResult.getResultsWithScores,
    {
      testId: testId as Id<"test">,
    }
  );

  const progress = useQuery(api.organizer.testResult.getProgress, {
    testId: testId as Id<"test">,
  });

  const questionProgress = useQuery(
    api.organizer.testMonitoring.getQuestionProgress,
    {
      testId: testId as Id<"test">,
    }
  );

  // Get test for resultsReleased status
  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  const updateTest = useMutation(api.organizer.test.updateTest);

  const handleToggleResultsReleased = async () => {
    if (!test) return;
    try {
      await updateTest({
        testId: test._id,
        data: {
          title: test.title,
          description: test.description || "",
          access: test.access,
          isPublished: test.isPublished,
          randomizeQuestions: test.randomizeQuestions,
          randomizeAnswers: test.randomizeAnswers,
          resultsReleased: !(test.resultsReleased ?? true),
        },
      });
      toast.success(
        (test.resultsReleased ?? true)
          ? "Results hidden from participants"
          : "Results released to participants"
      );
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to update settings");
      toast.error(errorMessage);
    }
  };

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
          return (a.participantName || "").localeCompare(
            b.participantName || ""
          );
        case "name-desc":
          return (b.participantName || "").localeCompare(
            a.participantName || ""
          );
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
    return (
      attempts.reduce((total, attempt) => {
        if (attempt.finishedAt && attempt.startedAt) {
          return total + (attempt.finishedAt - attempt.startedAt);
        }
        return total;
      }, 0) / 1000
    ); // Convert to seconds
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

  // Filter and sort question progress grid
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

      const totalQuestions =
        correctCount + wrongCount + needsReviewCount + unansweredCount;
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
          accuracy:
            answeredCount > 0 ? (correctCount / answeredCount) * 100 : 0,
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
      {/* Overview Stats Cards */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <div className="p-4 rounded-2xl border bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <UsersIcon className="size-4 text-primary" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              Participants
            </span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">
            {analytics?.overview.totalParticipants || 0}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {progress?.submissions || 0} completed
          </p>
        </div>

        <div className="p-4 rounded-2xl border bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <TrophyIcon className="size-4 text-amber-500" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              Avg Score
            </span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">
            {analytics?.overview.averageScore
              ? `${Math.round(analytics.overview.averageScore)}%`
              : "-"}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Median:{" "}
            {analytics?.overview.medianScore
              ? `${Math.round(analytics.overview.medianScore)}%`
              : "-"}
          </p>
        </div>

        <div className="p-4 rounded-2xl border bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <TargetIcon className="size-4 text-emerald-500" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              Completion
            </span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">
            {progress?.completitionRate
              ? `${Math.round(progress.completitionRate)}%`
              : "-"}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {progress?.submissions || 0} of{" "}
            {analytics?.overview.totalParticipants || 0}
          </p>
        </div>

        <div className="p-4 rounded-2xl border bg-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <ClockIcon className="size-4 text-blue-500" weight="fill" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              Avg Time
            </span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">
            {formatTime(progress?.averageTime)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Per participant</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4">
        <Tabs value={activeView} onValueChange={(v) => setActiveView(v as typeof activeView)}>
          <TabsList>
            <TabsTrigger value="leaderboard">
              Leaderboard {resultsWithScores && resultsWithScores.length > 0 && `(${resultsWithScores.length})`}
            </TabsTrigger>
            <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
          </TabsList>
        </Tabs>

        {activeView === "leaderboard" && (
          <div className="flex items-center gap-2">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 w-[160px] text-sm"
              />
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[140px] h-9 text-sm">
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
            {/* Release Results Toggle */}
            {test && (
              <button
                type="button"
                onClick={handleToggleResultsReleased}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
              >
                <span className="text-sm font-medium">Results</span>
                <div
                  className={cn(
                    "relative w-9 h-5 rounded-full transition-colors",
                    (test.resultsReleased ?? true) ? "bg-emerald-500" : "bg-muted-foreground/30"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-0.5 size-4 rounded-full bg-white shadow-sm transition-transform",
                      (test.resultsReleased ?? true) ? "translate-x-4" : "translate-x-0.5"
                    )}
                  />
                </div>
              </button>
            )}
          </div>
        )}

        {activeView === "breakdown" && (
          <div className="flex items-center gap-2">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={progressSearch}
                onChange={(e) => setProgressSearch(e.target.value)}
                className="pl-9 h-9 w-[160px] text-sm"
              />
            </div>
            <Select value={progressSort} onValueChange={setProgressSort}>
              <SelectTrigger className="w-[140px] h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="score-desc">Highest Score</SelectItem>
                <SelectItem value="score-asc">Lowest Score</SelectItem>
                <SelectItem value="correct-desc">Most Correct</SelectItem>
                <SelectItem value="name-asc">Name (A-Z)</SelectItem>
              </SelectContent>
            </Select>
            {/* Release Results Toggle */}
            {test && (
              <button
                type="button"
                onClick={handleToggleResultsReleased}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
              >
                <span className="text-sm font-medium">Results</span>
                <div
                  className={cn(
                    "relative w-9 h-5 rounded-full transition-colors",
                    (test.resultsReleased ?? true) ? "bg-emerald-500" : "bg-muted-foreground/30"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-0.5 size-4 rounded-full bg-white shadow-sm transition-transform",
                      (test.resultsReleased ?? true) ? "translate-x-4" : "translate-x-0.5"
                    )}
                  />
                </div>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Participant Results Table */}
      {activeView === "leaderboard" && (
        !filteredAndSortedParticipants ||
        filteredAndSortedParticipants.length === 0 ? (
          <div className="rounded-2xl border bg-card p-12 text-center text-muted-foreground text-sm">
            {resultsWithScores?.length === 0
              ? "No results yet"
              : "No participants match your search"}
          </div>
        ) : (
          <div className="rounded-2xl border bg-card overflow-hidden">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-4 w-16">#</TableHead>
                <TableHead>Participant</TableHead>
                <TableHead className="text-right">Score</TableHead>
                <TableHead className="text-right">Percentage</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="pr-4 text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedParticipants.map((participant, idx) => (
                <Link
                  key={participant.participantId}
                  to="/app/tests/$testId/results/$participantId"
                  params={{
                    testId,
                    participantId: participant.participantId,
                  }}
                  className="table-row group cursor-pointer hover:bg-muted/50 transition-colors"
                >
                  <TableCell className="pl-4">
                    <span
                      className={cn(
                        "text-sm font-medium tabular-nums",
                        idx === 0 && "text-amber-500",
                        idx === 1 && "text-zinc-400",
                        idx === 2 && "text-amber-700"
                      )}
                    >
                      {idx + 1}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-7">
                        <AvatarImage src={participant.participantImage} />
                        <AvatarFallback className="text-xs">
                          {(participant.participantName || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium truncate max-w-[200px]">
                        {participant.participantName || "Unknown"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-sm tabular-nums">
                      {participant.totalScore}/{participant.maxPossibleScore}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-sm font-medium tabular-nums">
                      {Math.round(participant.percentage || 0)}%
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant={
                        participant.isCompleted ? "success" : "secondary"
                      }
                      className="text-xs"
                    >
                      {participant.isCompleted ? "Done" : "In Progress"}
                    </Badge>
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="text-sm text-muted-foreground tabular-nums">
                        {formatTime(calculateTotalTime(participant.attempts))}
                      </span>
                      <CaretRightIcon className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </TableCell>
                </Link>
              ))}
            </TableBody>
          </Table>
          </div>
        )
      )}

      {/* Question Progress Grid */}
      {activeView === "breakdown" && !filteredAndSortedProgressGrid && (
        <div className="rounded-2xl border bg-card p-12 text-center text-muted-foreground text-sm">
          No data available yet
        </div>
      )}
      {activeView === "breakdown" && filteredAndSortedProgressGrid && (
          filteredAndSortedProgressGrid.grid.length === 0 ? (
            <div className="rounded-2xl border bg-card p-12 text-center text-muted-foreground text-sm">
              No participants match your search
            </div>
          ) : (
            <div className="space-y-4">
              {/* Grid */}
              {filteredAndSortedProgressGrid.sections.length === 1 ? (
                <div className="rounded-2xl border bg-card overflow-hidden">
                  <QuestionProgressTable
                    section={filteredAndSortedProgressGrid.sections[0]}
                    grid={filteredAndSortedProgressGrid.grid}
                  />
                </div>
              ) : (
                <Tabs
                  defaultValue={
                    filteredAndSortedProgressGrid.sections[0].sectionId
                  }
                  className="w-full"
                >
                  <TabsList>
                    {filteredAndSortedProgressGrid.sections.map((section) => (
                      <TabsTrigger
                        key={section.sectionId}
                        value={section.sectionId}
                      >
                        {section.sectionTitle}
                        <Badge
                          variant="secondary"
                          className="ml-1.5 text-[10px] px-1.5 py-0"
                        >
                          {section.questions.length}
                        </Badge>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {filteredAndSortedProgressGrid.sections.map((section) => (
                    <TabsContent
                      key={section.sectionId}
                      value={section.sectionId}
                    >
                      <div className="rounded-2xl border bg-card overflow-hidden">
                        <QuestionProgressTable
                          section={section}
                          grid={filteredAndSortedProgressGrid.grid}
                        />
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              )}

              {/* Legend */}
              <div className="flex items-center justify-end gap-5 text-xs">
                <div className="flex items-center gap-1.5">
                  <CheckCircleIcon
                    className="size-4 text-emerald-500"
                    weight="fill"
                  />
                  <span className="text-muted-foreground">Correct</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <XCircleIcon className="size-4 text-red-500" weight="fill" />
                  <span className="text-muted-foreground">Wrong</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <HourglassIcon
                    className="size-4 text-amber-500"
                    weight="fill"
                  />
                  <span className="text-muted-foreground">Needs Review</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MinusCircleIcon
                    className="size-4 text-muted-foreground/50"
                    weight="fill"
                  />
                  <span className="text-muted-foreground">Unanswered</span>
                </div>
              </div>
            </div>
          )
      )}
    </div>
  );
}

// Question Progress Table Component
function QuestionProgressTable({
  section,
  grid,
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
    stats?: {
      correct: number;
      wrong: number;
      needs_review: number;
      unanswered: number;
      total: number;
      answered: number;
      accuracy: number;
      score: number;
    };
  }>;
}) {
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

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="bg-muted">
            <th className="w-[220px] min-w-[220px] sticky left-0 bg-muted z-10 text-left text-xs font-medium text-muted-foreground py-3 px-4">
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
                <td className="w-[220px] min-w-[220px] sticky left-0 z-10 py-2.5 px-4 bg-inherit">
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
                      {Math.round(data.stats.score)}%
                    </span>
                  )}
                </td>
                {data.questions.map((q) => (
                  <td key={q.questionId} className="py-2.5 px-1">
                    <div className="flex justify-center">
                      {q.status === "correct" && (
                        <CheckCircleIcon
                          className="size-5 text-emerald-500"
                          weight="fill"
                        />
                      )}
                      {q.status === "wrong" && (
                        <XCircleIcon
                          className="size-5 text-red-500"
                          weight="fill"
                        />
                      )}
                      {q.status === "needs_review" && (
                        <HourglassIcon
                          className="size-5 text-amber-500"
                          weight="fill"
                        />
                      )}
                      {q.status === "unanswered" && (
                        <MinusCircleIcon
                          className="size-5 text-muted-foreground/30"
                          weight="fill"
                        />
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
