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
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { ShuffleIcon } from "@phosphor-icons/react/dist/csr/Shuffle";
import { LockKeyIcon } from "@phosphor-icons/react/dist/csr/LockKey";
import { EyeSlashIcon } from "@phosphor-icons/react/dist/csr/EyeSlash";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { UserPlusIcon } from "@phosphor-icons/react/dist/csr/UserPlus";
import { ListBulletsIcon } from "@phosphor-icons/react/dist/csr/ListBullets";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { PauseIcon } from "@phosphor-icons/react/dist/csr/Pause";
import { CrownIcon } from "@phosphor-icons/react/dist/csr/Crown";
import { PencilSimpleIcon } from "@phosphor-icons/react/dist/csr/PencilSimple";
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
    <div className="rounded-xl border  bg-card overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b  flex items-center justify-between">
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
        <div className="p-3 rounded-xl border  bg-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <UsersIcon className="size-3 text-blue-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Active</span>
          </div>
          <div className="text-lg font-semibold">12</div>
        </div>
        <div className="p-3 rounded-xl border  bg-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <CheckCircleIcon className="size-3 text-emerald-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Done</span>
          </div>
          <div className="text-lg font-semibold">23</div>
        </div>
        <div className="p-3 rounded-xl border  bg-card">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <TargetIcon className="size-3 text-amber-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Avg</span>
          </div>
          <div className="text-lg font-semibold">76%</div>
        </div>
        <div className="p-3 rounded-xl border  bg-card">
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
      <div className="rounded-xl border  bg-card p-2.5">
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
        <div className="p-3 rounded-xl border bg-card text-left">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-primary/10 flex items-center justify-center">
              <UsersIcon className="size-3 text-primary" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Participants</span>
          </div>
          <div className="text-lg font-semibold text-left">35</div>
        </div>
        <div className="p-3 rounded-xl border bg-card text-left">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <TrophyIcon className="size-3 text-emerald-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Highest</span>
          </div>
          <div className="text-lg font-semibold text-left">95%</div>
        </div>
        <div className="p-3 rounded-xl border bg-card text-left">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <TargetIcon className="size-3 text-amber-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Average</span>
          </div>
          <div className="text-lg font-semibold text-left">87%</div>
        </div>
        <div className="p-3 rounded-xl border bg-card text-left">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-6 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <ClockIcon className="size-3 text-purple-500" weight="fill" />
            </div>
            <span className="text-[10px] text-muted-foreground">Avg Time</span>
          </div>
          <div className="text-lg font-semibold text-left">28m</div>
        </div>
      </div>

      {/* Results Table */}
      <div className="rounded-xl border  bg-card overflow-hidden">
        <div className="p-3 border-b ">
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

/**
 * Demo component for AI Question Generation
 */
export function DemoAIGeneration() {
  const generatedQuestions = [
    { type: "Multiple Choice", text: "What is the primary function of mitochondria?" },
    { type: "True/False", text: "DNA replication occurs during the S phase of the cell cycle." },
    { type: "Short Answer", text: "Explain the process of osmosis in plant cells." },
  ];

  return (
    <div className="rounded-xl border  bg-card overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b  flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-lg bg-purple-500/10 flex items-center justify-center">
            <LightningIcon className="size-3 text-purple-500" weight="fill" />
          </div>
          <span className="text-xs font-medium">AI Question Generator</span>
        </div>
        <Badge className="text-[10px] px-1.5 py-0 bg-purple-500/10 text-purple-500 border-purple-500/20">
          Generating...
        </Badge>
      </div>

      {/* Input */}
      <div className="p-3 border-b  bg-muted/30">
        <div className="text-[10px] text-muted-foreground mb-1">Topic</div>
        <div className="text-xs font-medium">Cell Biology - Fundamentals</div>
      </div>

      {/* Generated Questions */}
      <div className="p-3 space-y-2">
        {generatedQuestions.map((q, idx) => (
          <div
            key={idx}
            className={cn(
              "p-2.5 rounded-lg border  bg-background",
              idx === 2 && "animate-pulse"
            )}
          >
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="text-[9px] px-1.5 py-0">
                {q.type}
              </Badge>
              <span className="text-[10px] text-muted-foreground">Q{idx + 1}</span>
            </div>
            <p className="text-[11px] leading-relaxed">{q.text}</p>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t  bg-muted/30 flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground">3 questions generated</span>
        <div className="flex items-center gap-1 text-[10px] text-purple-500">
          <div className="size-1.5 rounded-full bg-purple-500 animate-pulse" />
          Generating more...
        </div>
      </div>
    </div>
  );
}

/**
 * Demo component for Multi-language Translation
 */
export function DemoTranslation() {
  const languages = [
    { code: "EN", name: "English", flag: "🇺🇸", status: "original" },
    { code: "ES", name: "Spanish", flag: "🇪🇸", status: "translated" },
    { code: "FR", name: "French", flag: "🇫🇷", status: "translated" },
    { code: "DE", name: "German", flag: "🇩🇪", status: "translating" },
    { code: "JP", name: "Japanese", flag: "🇯🇵", status: "pending" },
  ];

  return (
    <div className="rounded-xl border  bg-card overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b  flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-lg bg-blue-500/10 flex items-center justify-center">
            <TranslateIcon className="size-3 text-blue-500" weight="fill" />
          </div>
          <span className="text-xs font-medium">Test Languages</span>
        </div>
        <span className="text-[10px] text-muted-foreground">5 languages</span>
      </div>

      {/* Original Question Preview */}
      <div className="p-3 border-b  bg-muted/30">
        <div className="text-[10px] text-muted-foreground mb-1">Original Question</div>
        <p className="text-xs">"What is the capital city of France?"</p>
      </div>

      {/* Languages List */}
      <div className="divide-y divide-border/30">
        {languages.map((lang) => (
          <div key={lang.code} className="px-3 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm">{lang.flag}</span>
              <div>
                <div className="text-xs font-medium">{lang.name}</div>
                <div className="text-[10px] text-muted-foreground">{lang.code}</div>
              </div>
            </div>
            <Badge
              variant={lang.status === "original" ? "secondary" : "outline"}
              className={cn(
                "text-[9px] px-1.5 py-0",
                lang.status === "translated" && "border-emerald-500 text-emerald-500",
                lang.status === "translating" && "border-blue-500 text-blue-500",
                lang.status === "pending" && "border-muted-foreground/50"
              )}
            >
              {lang.status === "translating" && (
                <div className="size-1.5 rounded-full bg-blue-500 animate-pulse mr-1" />
              )}
              {lang.status.charAt(0).toUpperCase() + lang.status.slice(1)}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Demo component for Real-time Analytics
 */
export function DemoAnalytics() {
  const scoreDistribution = [
    { range: "90-100%", count: 12, percentage: 34 },
    { range: "80-89%", count: 8, percentage: 23 },
    { range: "70-79%", count: 6, percentage: 17 },
    { range: "60-69%", count: 5, percentage: 14 },
    { range: "Below 60%", count: 4, percentage: 12 },
  ];

  return (
    <div className="rounded-xl border  bg-card overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b  flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-lg bg-emerald-500/10 flex items-center justify-center">
            <TargetIcon className="size-3 text-emerald-500" weight="fill" />
          </div>
          <span className="text-xs font-medium">Score Distribution</span>
        </div>
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">35 responses</Badge>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 divide-x divide-border/50 border-b ">
        <div className="p-3 text-center">
          <div className="text-lg font-semibold text-emerald-500">82%</div>
          <div className="text-[10px] text-muted-foreground">Average</div>
        </div>
        <div className="p-3 text-center">
          <div className="text-lg font-semibold">98%</div>
          <div className="text-[10px] text-muted-foreground">Highest</div>
        </div>
        <div className="p-3 text-center">
          <div className="text-lg font-semibold">45%</div>
          <div className="text-[10px] text-muted-foreground">Lowest</div>
        </div>
      </div>

      {/* Distribution Bars */}
      <div className="p-3 space-y-2">
        {scoreDistribution.map((item) => (
          <div key={item.range} className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground w-16 shrink-0">{item.range}</span>
            <div className="flex-1 h-4 bg-muted/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary/80 rounded-full"
                style={{ width: `${item.percentage}%` }}
              />
            </div>
            <span className="text-[10px] font-medium w-8 text-right">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Demo component for Anti-Cheating Measures
 */
export function DemoAntiCheating() {
  const settings = [
    { icon: ShuffleIcon, label: "Randomize Questions", description: "Different order for each participant", enabled: true },
    { icon: ShuffleIcon, label: "Randomize Answers", description: "Shuffle answer options", enabled: true },
    { icon: ClockIcon, label: "Time Limit", description: "30 minutes per section", enabled: true },
    { icon: LockKeyIcon, label: "Password Protection", description: "Require access code", enabled: false },
    { icon: EyeSlashIcon, label: "Tab Switch Detection", description: "Monitor browser focus", enabled: true },
  ];

  return (
    <div className="rounded-xl border  bg-card overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b  flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-lg bg-red-500/10 flex items-center justify-center">
            <ShieldCheckIcon className="size-3 text-red-500" weight="fill" />
          </div>
          <span className="text-xs font-medium">Security Settings</span>
        </div>
        <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-emerald-500 text-emerald-500">
          4 Active
        </Badge>
      </div>

      {/* Settings List */}
      <div className="divide-y divide-border/30">
        {settings.map((setting) => (
          <div key={setting.label} className="px-3 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={cn(
                "size-7 rounded-lg flex items-center justify-center",
                setting.enabled ? "bg-primary/10" : "bg-muted"
              )}>
                <setting.icon className={cn(
                  "size-3.5",
                  setting.enabled ? "text-primary" : "text-muted-foreground"
                )} />
              </div>
              <div>
                <div className="text-xs font-medium">{setting.label}</div>
                <div className="text-[10px] text-muted-foreground">{setting.description}</div>
              </div>
            </div>
            <div className={cn(
              "w-8 h-4 rounded-full transition-colors relative",
              setting.enabled ? "bg-primary" : "bg-muted"
            )}>
              <div className={cn(
                "absolute top-0.5 size-3 rounded-full bg-white transition-transform",
                setting.enabled ? "translate-x-4" : "translate-x-0.5"
              )} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Demo component for Team Collaboration
 */
export function DemoTeamCollab() {
  const members = [
    { name: "Sarah Chen", email: "sarah@company.com", role: "Owner", avatar: "SC" },
    { name: "Mike Johnson", email: "mike@company.com", role: "Admin", avatar: "MJ" },
    { name: "Emily Davis", email: "emily@company.com", role: "Editor", avatar: "ED" },
    { name: "Alex Kim", email: "alex@company.com", role: "Viewer", avatar: "AK" },
  ];

  return (
    <div className="rounded-xl border  bg-card overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b  flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-lg bg-blue-500/10 flex items-center justify-center">
            <UsersIcon className="size-3 text-blue-500" weight="fill" />
          </div>
          <span className="text-xs font-medium">Team Members</span>
        </div>
        <button className="flex items-center gap-1 text-[10px] text-primary hover:underline">
          <UserPlusIcon className="size-3" />
          Invite
        </button>
      </div>

      {/* Members List */}
      <div className="divide-y divide-border/30">
        {members.map((member) => (
          <div key={member.email} className="px-3 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Avatar className="size-7">
                <AvatarFallback className="text-[9px] font-medium bg-primary/10 text-primary">
                  {member.avatar}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="text-xs font-medium flex items-center gap-1">
                  {member.name}
                  {member.role === "Owner" && (
                    <CrownIcon className="size-3 text-amber-500" weight="fill" />
                  )}
                </div>
                <div className="text-[10px] text-muted-foreground">{member.email}</div>
              </div>
            </div>
            <Badge
              variant="outline"
              className={cn(
                "text-[9px] px-1.5 py-0",
                member.role === "Owner" && "border-amber-500 text-amber-500",
                member.role === "Admin" && "border-purple-500 text-purple-500",
                member.role === "Editor" && "border-blue-500 text-blue-500"
              )}
            >
              {member.role}
            </Badge>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t  bg-muted/30">
        <span className="text-[10px] text-muted-foreground">4 members · 2 pending invites</span>
      </div>
    </div>
  );
}

/**
 * Demo component for Flexible Scheduling
 */
export function DemoScheduling() {
  return (
    <div className="rounded-xl border  bg-card overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b  flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-lg bg-orange-500/10 flex items-center justify-center">
            <CalendarIcon className="size-3 text-orange-500" weight="fill" />
          </div>
          <span className="text-xs font-medium">Test Schedule</span>
        </div>
        <button className="text-[10px] text-primary hover:underline flex items-center gap-1">
          <PencilSimpleIcon className="size-3" />
          Edit
        </button>
      </div>

      {/* Schedule Details */}
      <div className="p-3 space-y-3">
        {/* Start Time */}
        <div className="flex items-start gap-3">
          <div className="size-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
            <div className="size-2 rounded-full bg-emerald-500" />
          </div>
          <div>
            <div className="text-[10px] text-muted-foreground">Starts</div>
            <div className="text-xs font-medium">Dec 15, 2024 at 9:00 AM</div>
            <div className="text-[10px] text-muted-foreground">Pacific Time (PT)</div>
          </div>
        </div>

        {/* Connector Line */}
        <div className="ml-4 border-l-2 border-dashed border-border h-4" />

        {/* End Time */}
        <div className="flex items-start gap-3">
          <div className="size-8 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0">
            <div className="size-2 rounded-full bg-red-500" />
          </div>
          <div>
            <div className="text-[10px] text-muted-foreground">Ends</div>
            <div className="text-xs font-medium">Dec 15, 2024 at 11:00 AM</div>
            <div className="text-[10px] text-muted-foreground">2 hour window</div>
          </div>
        </div>
      </div>

      {/* Settings */}
      <div className="px-3 py-2 border-t  bg-muted/30 space-y-1.5">
        <div className="flex items-center justify-between text-[10px]">
          <span className="text-muted-foreground">Auto-publish results</span>
          <span className="font-medium">After test ends</span>
        </div>
        <div className="flex items-center justify-between text-[10px]">
          <span className="text-muted-foreground">Late submissions</span>
          <span className="font-medium">Not allowed</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Demo component for Real-time Activity Log
 */
export function DemoActivityLog() {
  const activities = [
    { type: "participant_joined", name: "Sarah Chen", time: "Just now", icon: UserPlusIcon, color: "text-emerald-500", bgColor: "bg-emerald-500/10" },
    { type: "section_completed", name: "Mike Johnson", time: "2m ago", detail: "Section 1", icon: CheckCircleIcon, color: "text-blue-500", bgColor: "bg-blue-500/10" },
    { type: "test_submitted", name: "Emily Davis", time: "5m ago", icon: CheckCircleIcon, color: "text-emerald-500", bgColor: "bg-emerald-500/10" },
    { type: "test_paused", name: null, time: "8m ago", icon: PauseIcon, color: "text-amber-500", bgColor: "bg-amber-500/10" },
    { type: "test_resumed", name: null, time: "6m ago", icon: PlayIcon, color: "text-emerald-500", bgColor: "bg-emerald-500/10" },
    { type: "time_extended", name: null, time: "10m ago", detail: "+15 min", icon: ClockIcon, color: "text-blue-500", bgColor: "bg-blue-500/10" },
    { type: "participant_joined", name: "Alex Kim", time: "12m ago", icon: UserPlusIcon, color: "text-emerald-500", bgColor: "bg-emerald-500/10" },
  ];

  const getActivityLabel = (activity: typeof activities[0]) => {
    switch (activity.type) {
      case "participant_joined":
        return "joined the test";
      case "section_completed":
        return `completed ${activity.detail}`;
      case "test_submitted":
        return "submitted the test";
      case "test_paused":
        return "Test paused";
      case "test_resumed":
        return "Test resumed";
      case "time_extended":
        return `Time extended ${activity.detail}`;
      default:
        return "Activity";
    }
  };

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-lg bg-purple-500/10 flex items-center justify-center">
            <ListBulletsIcon className="size-3 text-purple-500" weight="fill" />
          </div>
          <span className="text-xs font-medium">Activity Log</span>
        </div>
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
          <div className="size-1.5 rounded-full bg-emerald-500 animate-pulse mr-1" />
          Live
        </Badge>
      </div>

      {/* Activity List */}
      <div className="divide-y divide-border/30">
        {activities.map((activity, idx) => {
          const Icon = activity.icon;
          const isOrganizerAction = !activity.name;

          return (
            <div key={idx} className="px-3 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={cn("size-6 rounded-full flex items-center justify-center", activity.bgColor)}>
                  <Icon className={cn("size-3", activity.color)} weight="fill" />
                </div>
                <span className="text-xs">
                  {!isOrganizerAction && (
                    <span className="font-medium">{activity.name} </span>
                  )}
                  <span className="text-muted-foreground">{getActivityLabel(activity)}</span>
                </span>
              </div>
              <span className="text-[10px] text-muted-foreground whitespace-nowrap">{activity.time}</span>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t bg-muted/30 flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground">Showing latest activities</span>
        <button className="text-[10px] text-primary hover:underline">View all</button>
      </div>
    </div>
  );
}
