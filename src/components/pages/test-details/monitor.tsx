import { useState, useMemo, useEffect } from "react";
import { useParams } from "@tanstack/react-router";
import { useQuery, usePaginatedQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import NumberFlow, { NumberFlowGroup } from "@number-flow/react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { XCircleIcon } from "@phosphor-icons/react/dist/csr/XCircle";
import { MinusCircleIcon } from "@phosphor-icons/react/dist/csr/MinusCircle";
import { HourglassIcon } from "@phosphor-icons/react/dist/csr/Hourglass";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { PauseIcon } from "@phosphor-icons/react/dist/csr/Pause";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { StopIcon } from "@phosphor-icons/react/dist/csr/Stop";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { UserPlusIcon } from "@phosphor-icons/react/dist/csr/UserPlus";
import { SignOutIcon } from "@phosphor-icons/react/dist/csr/SignOut";
import { EyeSlashIcon } from "@phosphor-icons/react/dist/csr/EyeSlash";
import { EyeIcon } from "@phosphor-icons/react/dist/csr/Eye";
import { ListBulletsIcon } from "@phosphor-icons/react/dist/csr/ListBullets";
import { formatDistanceToNow, format } from "date-fns";
import { cn, getErrorMessage } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";

export default function MonitorPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "completed">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeView, setActiveView] = useState<"participants" | "progress" | "activity">("participants");

  // Progress tab filters
  const [progressSearch, setProgressSearch] = useState("");
  const [progressSort, setProgressSort] = useState("name-asc");

  // Activity tab filters
  const [activitySearch, setActivitySearch] = useState("");
  const [activityTypeFilter, setActivityTypeFilter] = useState("all");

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

  // Create a map of user presence data for quick lookup
  const presenceMap = useMemo(() => {
    if (!onlinePresence) return new Map<string, { online: boolean; lastDisconnected: number }>();
    return new Map(
      onlinePresence.map((p) => [p.userId, { online: p.online, lastDisconnected: p.lastDisconnected }])
    );
  }, [onlinePresence]);

  // Filter and sort progress grid
  const filteredAndSortedProgressGrid = useMemo(() => {
    if (!questionProgress || questionProgress.grid.length === 0) return null;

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

    let filtered = [...gridWithStats];
    if (progressSearch.trim()) {
      const query = progressSearch.toLowerCase().trim();
      filtered = filtered.filter(
        (p) =>
          p.participant.name.toLowerCase().includes(query) ||
          p.participant.email.toLowerCase().includes(query)
      );
    }

    filtered.sort((a, b) => {
      switch (progressSort) {
        case "name-asc":
          return a.participant.name.localeCompare(b.participant.name);
        case "name-desc":
          return b.participant.name.localeCompare(a.participant.name);
        case "correct-desc":
          return b.stats.correct - a.stats.correct;
        case "correct-asc":
          return a.stats.correct - b.stats.correct;
        case "accuracy-desc":
          return b.stats.accuracy - a.stats.accuracy;
        case "progress-desc":
          return b.stats.answered - a.stats.answered;
        default:
          return 0;
      }
    });

    const showRank = progressSort.includes("correct") ||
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

    if (filterStatus === "active") {
      result = result.filter((p) => !p.isCompleted);
    } else if (filterStatus === "completed") {
      result = result.filter((p) => p.isCompleted);
    }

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

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      {overview?.timer && (overview.timer.status === "running" || overview.timer.status === "paused") && (
        <TimerWidget
          testId={testId as Id<"test">}
          timer={overview.timer}
        />
      )}

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-muted/50 rounded-lg">
          <button
            onClick={() => setActiveView("participants")}
            className={cn(
              "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
              activeView === "participants"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Participants
          </button>
          <button
            onClick={() => setActiveView("progress")}
            className={cn(
              "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
              activeView === "progress"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Progress
          </button>
          <button
            onClick={() => setActiveView("activity")}
            className={cn(
              "px-3 py-1.5 text-sm font-medium rounded-md transition-colors",
              activeView === "activity"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Activity
          </button>
        </div>

        {activeView === "participants" && (
          <div className="flex items-center gap-2">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 w-[200px] text-sm"
              />
            </div>
            <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as typeof filterStatus)}>
              <SelectTrigger className="w-[120px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {activeView === "progress" && (
          <div className="flex items-center gap-2">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={progressSearch}
                onChange={(e) => setProgressSearch(e.target.value)}
                className="pl-9 h-9 w-[200px] text-sm"
              />
            </div>
            <Select value={progressSort} onValueChange={setProgressSort}>
              <SelectTrigger className="w-[160px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                <SelectItem value="correct-desc">Best Score</SelectItem>
                <SelectItem value="progress-desc">Most Progress</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {activeView === "activity" && (
          <div className="flex items-center gap-2">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={activitySearch}
                onChange={(e) => setActivitySearch(e.target.value)}
                className="pl-9 h-9 w-[200px] text-sm"
              />
            </div>
            <Select value={activityTypeFilter} onValueChange={setActivityTypeFilter}>
              <SelectTrigger className="w-[160px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All activities</SelectItem>
                <SelectItem value="participant_joined">Joined</SelectItem>
                <SelectItem value="section_completed">Section completed</SelectItem>
                <SelectItem value="test_submitted">Test submitted</SelectItem>
                <SelectItem value="test_paused">Test paused</SelectItem>
                <SelectItem value="test_resumed">Test resumed</SelectItem>
                <SelectItem value="time_extended">Time extended</SelectItem>
                <SelectItem value="test_ended">Test ended</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {activeView === "participants" && (
          <motion.div
            key="participants"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
          >
            <ParticipantsView
              participants={filteredParticipants}
              presenceMap={presenceMap}
              formatTime={formatTime}
              isEmpty={participants?.length === 0}
            />
          </motion.div>
        )}
        {activeView === "progress" && (
          <motion.div
            key="progress"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
          >
            <ProgressView
              progressData={filteredAndSortedProgressGrid}
              isEmpty={!questionProgress || questionProgress.grid.length === 0}
            />
          </motion.div>
        )}
        {activeView === "activity" && (
          <motion.div
            key="activity"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
          >
            <ActivityView
              testId={testId as Id<"test">}
              search={activitySearch}
              typeFilter={activityTypeFilter}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Participants View Component
function ParticipantsView({
  participants,
  presenceMap,
  formatTime,
  isEmpty,
}: {
  participants: Array<{
    participantId: string;
    name: string;
    email: string;
    image?: string;
    isInProgress?: boolean;
    isCompleted: boolean;
    currentSection?: string | null;
    currentSectionId?: Id<"testSection"> | null;
    completedSections: number;
    totalSections: number;
    timeElapsed: number;
    startedAt: number;
  }>;
  presenceMap: Map<string, { online: boolean; lastDisconnected: number }>;
  formatTime: (ms: number) => string;
  isEmpty: boolean;
}) {
  if (isEmpty) {
    return (
      <div className="rounded-2xl border bg-card p-16 text-center">
        <UsersIcon className="size-10 text-muted-foreground/30 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">No participants yet</p>
        <p className="text-xs text-muted-foreground/70 mt-1">
          Participants will appear here once they start the test
        </p>
      </div>
    );
  }

  if (participants.length === 0) {
    return (
      <div className="rounded-2xl border bg-card p-12 text-center">
        <p className="text-sm text-muted-foreground">No participants match your filters</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border bg-card overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="bg-muted/30 border-b">
            <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider py-3 px-4">
              Participant
            </th>
            <th className="text-center text-xs font-medium text-muted-foreground uppercase tracking-wider py-3 px-3 w-24">
              Status
            </th>
            <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider py-3 px-3 w-36">
              Section
            </th>
            <th className="text-center text-xs font-medium text-muted-foreground uppercase tracking-wider py-3 px-3 w-24">
              Progress
            </th>
            <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider py-3 px-4 w-28">
              Time
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {participants.map((participant, idx) => {
            const presence = presenceMap.get(participant.participantId);
            const isOnline = presence?.online ?? false;
            const lastSeen = presence?.lastDisconnected;
            return (
              <motion.tr
                key={participant.participantId}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.02 }}
                className="hover:bg-muted/20 transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="relative shrink-0">
                      <Avatar className="size-8">
                        <AvatarImage src={participant.image} />
                        <AvatarFallback className="text-xs font-medium bg-primary/10 text-primary">
                          {participant.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className={cn(
                          "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card",
                          isOnline ? "bg-emerald-500" : "bg-zinc-400"
                        )}
                        title={isOnline ? "Online" : lastSeen ? `Last seen ${formatDistanceToNow(lastSeen, { addSuffix: true })}` : "Offline"}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate max-w-[200px]">{participant.name}</div>
                      <div className="text-xs text-muted-foreground truncate max-w-[200px]">{participant.email}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-3 text-center">
                  {participant.isCompleted ? (
                    <Badge variant="success" className="text-[10px] px-2 py-0.5">
                      Done
                    </Badge>
                  ) : isOnline ? (
                    <Badge variant="secondary" className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                      Online
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-[10px] px-2 py-0.5">
                      Away
                    </Badge>
                  )}
                </td>
                <td className="py-3 px-3">
                  <span className="text-sm text-muted-foreground truncate block max-w-[120px]">
                    {participant.currentSection || "—"}
                  </span>
                </td>
                <td className="py-3 px-3 text-center">
                  <span className="text-sm font-medium tabular-nums">
                    {participant.completedSections}
                  </span>
                  <span className="text-xs text-muted-foreground mx-0.5">/</span>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {participant.totalSections}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="text-sm font-mono tabular-nums">
                    {formatTime(participant.timeElapsed)}
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {participant.startedAt > 0
                      ? formatDistanceToNow(participant.startedAt, { addSuffix: true })
                      : "—"}
                  </div>
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// Progress View Component
function ProgressView({
  progressData,
  isEmpty,
}: {
  progressData: {
    sections: Array<{
      sectionId: string;
      sectionTitle: string;
      questions: { questionId: string; questionNumber: number }[];
    }>;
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
    showRank: boolean;
  } | null;
  isEmpty: boolean;
}) {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  // Set initial section
  useEffect(() => {
    if (progressData?.sections.length && !activeSection) {
      setActiveSection(progressData.sections[0].sectionId);
    }
  }, [progressData, activeSection]);

  if (isEmpty) {
    return (
      <div className="rounded-2xl border bg-card p-16 text-center">
        <HourglassIcon className="size-10 text-muted-foreground/30 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">No progress data available</p>
        <p className="text-xs text-muted-foreground/70 mt-1">
          Progress will appear as participants answer questions
        </p>
      </div>
    );
  }

  if (!progressData || progressData.grid.length === 0) {
    return (
      <div className="rounded-2xl border bg-card p-12 text-center">
        <p className="text-sm text-muted-foreground">No participants match your search</p>
      </div>
    );
  }

  const currentSection = progressData.sections.find(s => s.sectionId === activeSection) || progressData.sections[0];

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex items-center gap-6 text-xs">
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
          <MinusCircleIcon className="size-4 text-muted-foreground/40" weight="fill" />
          <span className="text-muted-foreground">Unanswered</span>
        </div>
      </div>

      {/* Section Tabs (if multiple) */}
      {progressData.sections.length > 1 && (
        <div className="flex items-center gap-1 p-1 bg-muted/30 rounded-lg w-fit">
          {progressData.sections.map((section) => (
            <button
              key={section.sectionId}
              onClick={() => setActiveSection(section.sectionId)}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-2",
                activeSection === section.sectionId
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {section.sectionTitle}
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                {section.questions.length}
              </Badge>
            </button>
          ))}
        </div>
      )}

      {/* Progress Grid */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/30 border-b">
                {progressData.showRank && (
                  <th className="w-12 text-center text-xs font-medium text-muted-foreground py-3 px-2">
                    #
                  </th>
                )}
                <th className="text-left text-xs font-medium text-muted-foreground py-3 px-4 min-w-[200px]">
                  Participant
                </th>
                <th className="text-center text-xs font-medium text-muted-foreground py-3 px-3 min-w-[70px]">
                  Score
                </th>
                {currentSection.questions.map((q, idx) => (
                  <th
                    key={q.questionId}
                    className="text-center text-[10px] font-medium text-muted-foreground py-3 px-1 min-w-[36px]"
                  >
                    Q{idx + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {progressData.grid.map((data, rowIdx) => {
                const sectionAnswers = data.sections.find(s => s.sectionId === currentSection.sectionId);
                return (
                  <motion.tr
                    key={data.participant.participantId}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: rowIdx * 0.02 }}
                    className="hover:bg-muted/20 transition-colors"
                  >
                    {progressData.showRank && (
                      <td className="text-center py-3 px-2">
                        <span className={cn(
                          "text-xs font-medium tabular-nums",
                          data.rank === 1 && "text-amber-500",
                          data.rank === 2 && "text-zinc-400",
                          data.rank === 3 && "text-amber-700"
                        )}>
                          {data.rank}
                        </span>
                      </td>
                    )}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-7 shrink-0">
                          <AvatarImage src={data.participant.image} />
                          <AvatarFallback className="text-[10px] font-medium bg-primary/10 text-primary">
                            {data.participant.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm truncate max-w-[150px]">
                          {data.participant.name}
                        </span>
                      </div>
                    </td>
                    <td className="text-center py-3 px-3">
                      {data.stats && (
                        <span className="text-sm font-medium tabular-nums">
                          {Math.round(data.stats.accuracy)}%
                        </span>
                      )}
                    </td>
                    {sectionAnswers?.questions.map((q) => (
                      <td key={q.questionId} className="py-3 px-1">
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
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Control Panel - Timer + Actions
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
  const [showExtendMenu, setShowExtendMenu] = useState(false);
  const [isPauseLoading, setIsPauseLoading] = useState(false);
  const [isResumeLoading, setIsResumeLoading] = useState(false);
  const [isExtendLoading, setIsExtendLoading] = useState(false);
  const [isStopLoading, setIsStopLoading] = useState(false);

  // Mutations with optimistic updates
  const pauseTest = useMutation(
    api.organizer.test.pauseTest
  ).withOptimisticUpdate((localStore, args) => {
    const currentValue = localStore.getQuery(api.organizer.testMonitoring.getMonitoringOverview, {
      testId: args.testId,
    });
    if (!currentValue) return;
    localStore.setQuery(
      api.organizer.testMonitoring.getMonitoringOverview,
      { testId: args.testId },
      {
        ...currentValue,
        timer: {
          ...currentValue.timer,
          status: "paused",
          pausedAt: Date.now(),
        },
      }
    );
  });

  const resumeTest = useMutation(
    api.organizer.test.resumeTest
  ).withOptimisticUpdate((localStore, args) => {
    const currentValue = localStore.getQuery(api.organizer.testMonitoring.getMonitoringOverview, {
      testId: args.testId,
    });
    if (!currentValue || !currentValue.timer.pausedAt) return;
    const pauseDuration = Date.now() - currentValue.timer.pausedAt;
    localStore.setQuery(
      api.organizer.testMonitoring.getMonitoringOverview,
      { testId: args.testId },
      {
        ...currentValue,
        timer: {
          ...currentValue.timer,
          status: "running",
          pausedAt: undefined,
          totalPausedDuration: currentValue.timer.totalPausedDuration + pauseDuration,
          scheduledEndAt: currentValue.timer.scheduledEndAt
            ? currentValue.timer.scheduledEndAt + pauseDuration
            : undefined,
        },
      }
    );
  });

  const extendTestTime = useMutation(
    api.organizer.test.extendTestTime
  ).withOptimisticUpdate((localStore, args) => {
    const currentValue = localStore.getQuery(api.organizer.testMonitoring.getMonitoringOverview, {
      testId: args.testId,
    });
    if (!currentValue || !currentValue.timer.scheduledEndAt) return;
    const additionalMs = (args.additionalMinutes || 0) * 60 * 1000;
    localStore.setQuery(
      api.organizer.testMonitoring.getMonitoringOverview,
      { testId: args.testId },
      {
        ...currentValue,
        timer: {
          ...currentValue.timer,
          scheduledEndAt: currentValue.timer.scheduledEndAt + additionalMs,
        },
      }
    );
  });

  const stopTest = useMutation(
    api.organizer.test.stopTest
  ).withOptimisticUpdate((localStore, args) => {
    const currentValue = localStore.getQuery(api.organizer.testMonitoring.getMonitoringOverview, {
      testId: args.testId,
    });
    if (!currentValue) return;
    localStore.setQuery(
      api.organizer.testMonitoring.getMonitoringOverview,
      { testId: args.testId },
      {
        ...currentValue,
        timer: {
          ...currentValue.timer,
          status: "finished",
          finishedAt: Date.now(),
        },
      }
    );
  });

  useEffect(() => {
    if (timer.status === "running") {
      setNow(Date.now());
      const interval = setInterval(() => setNow(Date.now()), 1000);
      return () => clearInterval(interval);
    }
  }, [timer.status]);

  const elapsed = useMemo(() => {
    if (!timer.scheduledStartAt) return 0;
    if (timer.status === "paused" && timer.pausedAt) {
      return timer.pausedAt - timer.scheduledStartAt - timer.totalPausedDuration;
    }
    return now - timer.scheduledStartAt - timer.totalPausedDuration;
  }, [now, timer]);

  const remaining = useMemo(() => {
    if (!timer.scheduledEndAt) return null;
    if (timer.status === "paused" && timer.pausedAt) return timer.scheduledEndAt - timer.pausedAt;
    return Math.max(0, timer.scheduledEndAt - now);
  }, [now, timer]);

  // Calculate time components for NumberFlow
  const getTimeComponents = (ms: number) => {
    const totalSeconds = Math.floor(Math.abs(ms) / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { hours, minutes, seconds, hasHours: hours > 0 };
  };

  const handlePause = async () => {
    setIsPauseLoading(true);
    try {
      await pauseTest({ testId });
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to pause test"));
    } finally {
      setIsPauseLoading(false);
    }
  };

  const handleResume = async () => {
    setIsResumeLoading(true);
    try {
      await resumeTest({ testId });
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to resume test"));
    } finally {
      setIsResumeLoading(false);
    }
  };

  const handleExtend = async (minutes: number) => {
    setIsExtendLoading(true);
    try {
      await extendTestTime({ testId, additionalMinutes: minutes });
      setShowExtendMenu(false);
      toast.success(`Added ${minutes} minutes`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to extend time"));
    } finally {
      setIsExtendLoading(false);
    }
  };

  const handleStop = async () => {
    setIsStopLoading(true);
    try {
      await stopTest({ testId, reason: "Manually stopped" });
      setShowStopDialog(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to stop test"));
    } finally {
      setIsStopLoading(false);
    }
  };

  const isLowTime = remaining !== null && remaining < 5 * 60 * 1000;
  const isCriticalTime = remaining !== null && remaining < 60 * 1000;
  const isPaused = timer.status === "paused";
  const isAnyLoading = isPauseLoading || isResumeLoading || isExtendLoading || isStopLoading;

  const elapsedTime = getTimeComponents(elapsed);
  const remainingTime = remaining !== null ? getTimeComponents(remaining) : null;

  return (
    <>
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border bg-card transition-all duration-300",
          isPaused && "border-amber-500/40 bg-amber-50/50 dark:bg-amber-950/20",
          isLowTime && !isPaused && "border-red-500/40 bg-red-50/50 dark:bg-red-950/20"
        )}
      >
        <div className="relative px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left: Timer Display */}
            <div className="flex items-center gap-6">
              {/* Elapsed Time */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Elapsed
                </span>
                <NumberFlowGroup>
                  <div
                    style={{ fontVariantNumeric: "tabular-nums", "--number-flow-char-height": "0.85em" } as React.CSSProperties}
                    className="flex items-baseline text-2xl font-semibold text-foreground"
                  >
                    {elapsedTime.hasHours && (
                      <>
                        <NumberFlow trend={1} value={elapsedTime.hours} format={{ minimumIntegerDigits: 2 }} />
                        <span className="text-muted-foreground/50 mx-px">:</span>
                      </>
                    )}
                    <NumberFlow
                      trend={1}
                      value={elapsedTime.minutes}
                      digits={{ 1: { max: 5 } }}
                      format={{ minimumIntegerDigits: 2 }}
                    />
                    <span className="text-muted-foreground/50 mx-px">:</span>
                    <NumberFlow
                      trend={1}
                      value={elapsedTime.seconds}
                      digits={{ 1: { max: 5 } }}
                      format={{ minimumIntegerDigits: 2 }}
                    />
                  </div>
                </NumberFlowGroup>
              </div>

              {/* Remaining Time */}
              {remainingTime && (
                <>
                  <div className="h-8 w-px bg-border" />
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "text-xs font-medium uppercase tracking-wide transition-colors",
                        isLowTime ? "text-red-600 dark:text-red-400" : "text-muted-foreground"
                      )}
                    >
                      Remaining
                    </span>
                    <NumberFlowGroup>
                      <motion.div
                        style={{ fontVariantNumeric: "tabular-nums", "--number-flow-char-height": "0.85em" } as React.CSSProperties}
                        className={cn(
                          "flex items-baseline text-2xl font-semibold transition-colors",
                          isLowTime ? "text-red-600 dark:text-red-400" : "text-foreground"
                        )}
                        animate={isCriticalTime ? { opacity: [1, 0.5, 1] } : {}}
                        transition={{ duration: 0.5, repeat: Infinity }}
                      >
                        {remainingTime.hasHours && (
                          <>
                            <NumberFlow trend={-1} value={remainingTime.hours} format={{ minimumIntegerDigits: 2 }} />
                            <span className={cn("mx-px", isLowTime ? "text-red-400/50" : "text-muted-foreground/50")}>:</span>
                          </>
                        )}
                        <NumberFlow
                          trend={-1}
                          value={remainingTime.minutes}
                          digits={{ 1: { max: 5 } }}
                          format={{ minimumIntegerDigits: 2 }}
                        />
                        <span className={cn("mx-px", isLowTime ? "text-red-400/50" : "text-muted-foreground/50")}>:</span>
                        <NumberFlow
                          trend={-1}
                          value={remainingTime.seconds}
                          digits={{ 1: { max: 5 } }}
                          format={{ minimumIntegerDigits: 2 }}
                        />
                      </motion.div>
                    </NumberFlowGroup>
                  </div>
                </>
              )}
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
              {/* Extend Time */}
              {timer.scheduledEndAt && (
                <Popover open={showExtendMenu} onOpenChange={setShowExtendMenu}>
                  <PopoverTrigger asChild>
                    <button
                      className={cn(
                        "h-9 px-3 text-sm font-medium rounded-lg transition-all duration-200",
                        "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                        "flex items-center gap-2",
                        isExtendLoading && "opacity-70 cursor-not-allowed"
                      )}
                      disabled={isAnyLoading}
                    >
                      {isExtendLoading ? (
                        <CircleNotchIcon className="size-4 animate-spin" />
                      ) : (
                        <ClockIcon className="size-4" />
                      )}
                      <span className="hidden sm:inline">Add Time</span>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-36 p-1" align="end">
                    {[5, 10, 15, 30].map((mins) => (
                      <button
                        key={mins}
                        onClick={() => handleExtend(mins)}
                        disabled={isExtendLoading}
                        className={cn(
                          "w-full px-3 py-2 text-sm text-left rounded-md transition-colors",
                          "hover:bg-muted",
                          isExtendLoading && "opacity-50 cursor-not-allowed"
                        )}
                      >
                        +{mins} minutes
                      </button>
                    ))}
                  </PopoverContent>
                </Popover>
              )}

              {/* Pause/Resume */}
              {timer.status === "running" ? (
                <button
                  onClick={handlePause}
                  disabled={isAnyLoading}
                  className={cn(
                    "h-9 px-3 text-sm font-medium rounded-lg transition-all duration-200",
                    "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                    "flex items-center gap-2",
                    isPauseLoading && "opacity-70 cursor-not-allowed"
                  )}
                >
                  {isPauseLoading ? (
                    <CircleNotchIcon className="size-4 animate-spin" />
                  ) : (
                    <PauseIcon className="size-4" weight="bold" />
                  )}
                  Pause
                </button>
              ) : (
                <button
                  onClick={handleResume}
                  disabled={isAnyLoading}
                  className={cn(
                    "h-9 px-3 text-sm font-medium rounded-lg transition-all duration-200",
                    "bg-amber-500 text-white hover:bg-amber-600",
                    "flex items-center gap-2",
                    isResumeLoading && "opacity-70 cursor-not-allowed"
                  )}
                >
                  {isResumeLoading ? (
                    <CircleNotchIcon className="size-4 animate-spin" />
                  ) : (
                    <PlayIcon className="size-4" weight="fill" />
                  )}
                  Resume
                </button>
              )}

              {/* End Test */}
              <button
                onClick={() => setShowStopDialog(true)}
                disabled={isAnyLoading}
                className={cn(
                  "h-9 px-3 text-sm font-medium rounded-lg transition-all duration-200",
                  "border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400",
                  "hover:bg-red-50 dark:hover:bg-red-950/50",
                  "flex items-center gap-2",
                  isStopLoading && "opacity-70 cursor-not-allowed"
                )}
              >
                <StopIcon className="size-4" />
                End
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stop Dialog */}
      <AlertDialog open={showStopDialog} onOpenChange={setShowStopDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>End test now?</AlertDialogTitle>
            <AlertDialogDescription>
              This will immediately end the test. Participants won't be able to submit new answers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isStopLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleStop}
              disabled={isStopLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isStopLoading ? (
                <span className="flex items-center gap-2">
                  <CircleNotchIcon className="size-4 animate-spin" />
                  Ending...
                </span>
              ) : (
                "End test"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// Activity View Component
type ActivityEventType =
  | "participant_joined"
  | "participant_disconnected"
  | "section_completed"
  | "test_submitted"
  | "tab_hidden"
  | "tab_visible"
  | "test_paused"
  | "test_resumed"
  | "time_extended"
  | "test_ended";

function getEventConfig(eventType: ActivityEventType) {
  switch (eventType) {
    case "participant_joined":
      return {
        icon: UserPlusIcon,
        color: "text-emerald-500",
        bgColor: "bg-emerald-500/10",
        label: "joined the test",
      };
    case "participant_disconnected":
      return {
        icon: SignOutIcon,
        color: "text-red-500",
        bgColor: "bg-red-500/10",
        label: "disconnected",
      };
    case "section_completed":
      return {
        icon: CheckCircleIcon,
        color: "text-blue-500",
        bgColor: "bg-blue-500/10",
        label: "completed",
      };
    case "test_submitted":
      return {
        icon: CheckCircleIcon,
        color: "text-emerald-500",
        bgColor: "bg-emerald-500/10",
        label: "submitted the test",
      };
    case "tab_hidden":
      return {
        icon: EyeSlashIcon,
        color: "text-amber-500",
        bgColor: "bg-amber-500/10",
        label: "left the tab",
      };
    case "tab_visible":
      return {
        icon: EyeIcon,
        color: "text-sky-500",
        bgColor: "bg-sky-500/10",
        label: "returned to tab",
      };
    case "test_paused":
      return {
        icon: PauseIcon,
        color: "text-amber-500",
        bgColor: "bg-amber-500/10",
        label: "Test paused",
      };
    case "test_resumed":
      return {
        icon: PlayIcon,
        color: "text-emerald-500",
        bgColor: "bg-emerald-500/10",
        label: "Test resumed",
      };
    case "time_extended":
      return {
        icon: ClockIcon,
        color: "text-blue-500",
        bgColor: "bg-blue-500/10",
        label: "Time extended",
      };
    case "test_ended":
      return {
        icon: StopIcon,
        color: "text-red-500",
        bgColor: "bg-red-500/10",
        label: "Test ended",
      };
    default:
      return {
        icon: ListBulletsIcon,
        color: "text-muted-foreground",
        bgColor: "bg-muted",
        label: "Activity",
      };
  }
}

const ITEMS_PER_PAGE = 20;

function ActivityView({
  testId,
  search,
  typeFilter,
}: {
  testId: Id<"test">;
  search: string;
  typeFilter: string;
}) {
  // Real query with pagination, search, and filters
  const { results, status, loadMore } = usePaginatedQuery(
    api.organizer.testActivity.getActivityLog,
    {
      testId,
      search: search.trim() || undefined,
      eventType: typeFilter === "all" ? undefined : typeFilter,
    },
    { initialNumItems: ITEMS_PER_PAGE }
  );

  const isLoading = status === "LoadingFirstPage";
  const canLoadMore = status === "CanLoadMore" || status === "LoadingMore";
  const isLoadingMore = status === "LoadingMore";

  return (
    <div className="space-y-4">
      {/* Loading state */}
      {isLoading && (
        <div className="rounded-2xl border bg-card p-12 text-center">
          <CircleNotchIcon className="size-8 text-muted-foreground/30 mx-auto mb-2 animate-spin" />
          <p className="text-sm text-muted-foreground">Loading activities...</p>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && (!results || results.length === 0) && (
        <div className="rounded-2xl border bg-card p-12 text-center">
          <ListBulletsIcon className="size-8 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            {search.trim() || typeFilter !== "all" ? "No matching activities" : "No activity yet"}
          </p>
        </div>
      )}

      {/* Table */}
      {!isLoading && results && results.length > 0 && (
        <div className="rounded-2xl border bg-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left text-xs font-medium text-muted-foreground py-2 px-3">
                  Activity
                </th>
                <th className="text-right text-xs font-medium text-muted-foreground py-2 px-3 w-36">
                  Timestamp
                </th>
                <th className="text-right text-xs font-medium text-muted-foreground py-2 px-3 w-32">
                  Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {results.map((activity, idx) => {
                const config = getEventConfig(activity.eventType as ActivityEventType);
                const Icon = config.icon;
                const isOrganizerAction = [
                  "test_paused",
                  "test_resumed",
                  "time_extended",
                  "test_ended",
                ].includes(activity.eventType);

                return (
                  <motion.tr
                    key={activity._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.01 }}
                    className="hover:bg-muted/20 transition-colors"
                  >
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={cn(
                            "size-6 rounded-full flex items-center justify-center shrink-0",
                            config.bgColor
                          )}
                        >
                          <Icon className={cn("size-3", config.color)} weight="fill" />
                        </div>
                        <span className="text-sm">
                          {!isOrganizerAction && activity.participantName && (
                            <span className="font-medium">{activity.participantName} </span>
                          )}
                          <span className="text-muted-foreground">
                            {config.label}
                            {activity.eventType === "time_extended" &&
                              activity.metadata?.minutes &&
                              ` +${activity.metadata.minutes}m`}
                            {activity.eventType === "section_completed" &&
                              activity.metadata?.sectionName &&
                              ` (${activity.metadata.sectionName})`}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="py-2 px-3 text-right">
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(activity.timestamp, "MMM dd, HH:mm:ss")}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right">
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                      </span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Load More */}
      {canLoadMore && (
        <div className="flex justify-center">
          <button
            onClick={() => loadMore(ITEMS_PER_PAGE)}
            disabled={isLoadingMore}
            className="px-4 py-2 text-sm rounded-lg border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isLoadingMore ? (
              <>
                <CircleNotchIcon className="size-4 animate-spin" />
                Loading...
              </>
            ) : (
              "Load More"
            )}
          </button>
        </div>
      )}
    </div>
  );
}
