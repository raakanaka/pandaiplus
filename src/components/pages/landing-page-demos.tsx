import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { XCircleIcon } from "@phosphor-icons/react/dist/csr/XCircle";
import { MinusCircleIcon } from "@phosphor-icons/react/dist/csr/MinusCircle";
import { HourglassIcon } from "@phosphor-icons/react/dist/csr/Hourglass";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { TrophyIcon } from "@phosphor-icons/react/dist/csr/Trophy";
import { TargetIcon } from "@phosphor-icons/react/dist/csr/Target";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { cn } from "@/lib/utils";

// Dummy data for question progress grid
// Question 4 and 8 are essay questions (needs_review)
const dummyParticipants = [
  { name: "Sarah Chen", avatar: "SC", answers: ["correct", "correct", "wrong", "needs_review", "correct", "correct", "wrong", "needs_review"] },
  { name: "Mike Johnson", avatar: "MJ", answers: ["correct", "wrong", "correct", "needs_review", "unanswered", "correct", "correct", "unanswered"] },
  { name: "Emily Davis", avatar: "ED", answers: ["correct", "correct", "correct", "needs_review", "correct", "correct", "correct", "needs_review"] },
  { name: "Alex Kim", avatar: "AK", answers: ["wrong", "correct", "correct", "needs_review", "correct", "wrong", "correct", "needs_review"] },
  { name: "Jordan Lee", avatar: "JL", answers: ["correct", "correct", "correct", "needs_review", "correct", "correct", "unanswered", "unanswered"] },
];

// Dummy data for results
const dummyResults = [
  { name: "Sarah Chen", avatar: "SC", score: 87, time: "24m", status: "completed" },
  { name: "Mike Johnson", avatar: "MJ", score: 92, time: "31m", status: "completed" },
  { name: "Emily Davis", avatar: "ED", score: 78, time: "28m", status: "completed" },
  { name: "Alex Kim", avatar: "AK", score: 95, time: "22m", status: "completed" },
  { name: "Jordan Lee", avatar: "JL", score: 81, time: "35m", status: "completed" },
];

/**
 * Demo component for question progress grid (Monitor section)
 */
export function DemoQuestionProgressGrid() {
  const questions = Array.from({ length: 8 }, (_, i) => i + 1);

  return (
    <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-medium">Question Progress</h3>
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Live</Badge>
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          <div className="flex items-center gap-1">
            <CheckCircleIcon className="size-3 text-emerald-500" weight="fill" />
            <span className="text-muted-foreground">Correct</span>
          </div>
          <div className="flex items-center gap-1">
            <XCircleIcon className="size-3 text-red-500" weight="fill" />
            <span className="text-muted-foreground">Wrong</span>
          </div>
          <div className="flex items-center gap-1">
            <HourglassIcon className="size-3 text-amber-500" weight="fill" />
            <span className="text-muted-foreground">Review</span>
          </div>
          <div className="flex items-center gap-1">
            <MinusCircleIcon className="size-3 text-muted-foreground/50" weight="fill" />
            <span className="text-muted-foreground">Unanswered</span>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-muted/30">
              <th className="text-left text-[10px] font-medium text-muted-foreground py-2 px-3 w-[140px]">
                Participant
              </th>
              <th className="text-center text-[10px] font-medium text-muted-foreground py-2 px-2 w-[50px]">
                Score
              </th>
              {questions.map((q) => (
                <th
                  key={q}
                  className="text-center text-[10px] font-medium text-muted-foreground py-2 px-1 w-[28px]"
                >
                  {q}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {dummyParticipants.map((participant, idx) => {
              const correct = participant.answers.filter(a => a === "correct").length;
              const answered = participant.answers.filter(a => a !== "unanswered").length;
              const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;

              return (
                <tr
                  key={participant.name}
                  className={cn(
                    "transition-colors",
                    idx % 2 === 0 && "bg-muted/5"
                  )}
                >
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2">
                      <Avatar className="size-5">
                        <AvatarFallback className="text-[8px] font-medium bg-primary/10 text-primary">
                          {participant.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs truncate">{participant.name}</span>
                    </div>
                  </td>
                  <td className="text-center py-2 px-2">
                    <span className="text-[10px] font-medium tabular-nums">{accuracy}%</span>
                  </td>
                  {participant.answers.map((answer, i) => (
                    <td key={i} className="py-2 px-1">
                      <div className="flex justify-center">
                        {answer === "correct" && (
                          <CheckCircleIcon className="size-4 text-emerald-500" weight="fill" />
                        )}
                        {answer === "wrong" && (
                          <XCircleIcon className="size-4 text-red-500" weight="fill" />
                        )}
                        {answer === "needs_review" && (
                          <HourglassIcon className="size-4 text-amber-500" weight="fill" />
                        )}
                        {answer === "unanswered" && (
                          <MinusCircleIcon className="size-4 text-muted-foreground/30" weight="fill" />
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Demo component for live monitoring overview
 */
export function DemoMonitoringOverview() {
  return (
    <div className="space-y-3">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        <div className="p-3 rounded-xl border border-border/50 bg-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <UsersIcon className="size-3 text-blue-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Active</span>
          </div>
          <div className="text-lg font-semibold">12</div>
        </div>
        <div className="p-3 rounded-xl border border-border/50 bg-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <CheckCircleIcon className="size-3 text-emerald-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Done</span>
          </div>
          <div className="text-lg font-semibold">23</div>
        </div>
        <div className="p-3 rounded-xl border border-border/50 bg-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <TargetIcon className="size-3 text-amber-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Avg</span>
          </div>
          <div className="text-lg font-semibold">76%</div>
        </div>
        <div className="p-3 rounded-xl border border-border/50 bg-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <ClockIcon className="size-3 text-purple-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Time</span>
          </div>
          <div className="text-lg font-semibold">28m</div>
        </div>
      </div>

      {/* Timer Widget */}
      <div className="rounded-xl border border-border/50 bg-card p-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-medium text-emerald-500">Running</span>
            <span className="text-[10px] text-muted-foreground">· Ends 3:30 PM</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-muted-foreground">Elapsed</span>
              <span className="font-mono text-xs font-semibold tabular-nums">45m 23s</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-muted-foreground">Remaining</span>
              <span className="font-mono text-xs font-semibold tabular-nums">14m 37s</span>
            </div>
          </div>
        </div>
      </div>

      {/* Question Progress Grid */}
      <DemoQuestionProgressGrid />
    </div>
  );
}

/**
 * Demo component for results/analytics
 */
export function DemoResultsOverview() {
  return (
    <div className="space-y-3">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        <div className="p-3 rounded-xl border border-border/50 bg-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-primary/10 flex items-center justify-center">
              <UsersIcon className="size-3 text-primary" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Total</span>
          </div>
          <div className="text-lg font-semibold">35</div>
        </div>
        <div className="p-3 rounded-xl border border-border/50 bg-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <TrophyIcon className="size-3 text-emerald-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Highest</span>
          </div>
          <div className="text-lg font-semibold">95%</div>
        </div>
        <div className="p-3 rounded-xl border border-border/50 bg-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <TargetIcon className="size-3 text-amber-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Average</span>
          </div>
          <div className="text-lg font-semibold">87%</div>
        </div>
        <div className="p-3 rounded-xl border border-border/50 bg-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <ClockIcon className="size-3 text-purple-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Avg Time</span>
          </div>
          <div className="text-lg font-semibold">28m</div>
        </div>
      </div>

      {/* Results Table */}
      <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
        <div className="p-3 border-b border-border/50">
          <h3 className="text-xs font-medium">Leaderboard</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="bg-muted/30">
              <th className="text-center text-[10px] font-medium text-muted-foreground py-2 px-2 w-[40px]">#</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground py-2 px-3">Participant</th>
              <th className="text-center text-[10px] font-medium text-muted-foreground py-2 px-2">Score</th>
              <th className="text-center text-[10px] font-medium text-muted-foreground py-2 px-2">Time</th>
              <th className="text-center text-[10px] font-medium text-muted-foreground py-2 px-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {dummyResults
              .sort((a, b) => b.score - a.score)
              .map((result, idx) => (
                <tr key={result.name} className={cn(idx % 2 === 0 && "bg-muted/5")}>
                  <td className="text-center py-2 px-2">
                    <span className={cn(
                      "text-[10px] font-medium tabular-nums",
                      idx === 0 && "text-amber-500",
                      idx === 1 && "text-zinc-400",
                      idx === 2 && "text-amber-700"
                    )}>
                      {idx + 1}
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2">
                      <Avatar className="size-5">
                        <AvatarFallback className="text-[8px] font-medium bg-primary/10 text-primary">
                          {result.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs">{result.name}</span>
                    </div>
                  </td>
                  <td className="text-center py-2 px-2">
                    <span className="text-xs font-semibold tabular-nums">{result.score}%</span>
                  </td>
                  <td className="text-center py-2 px-2">
                    <span className="text-[10px] text-muted-foreground tabular-nums">{result.time}</span>
                  </td>
                  <td className="text-center py-2 px-2">
                    <Badge variant="success" className="text-[9px] px-1.5 py-0">
                      Done
                    </Badge>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
