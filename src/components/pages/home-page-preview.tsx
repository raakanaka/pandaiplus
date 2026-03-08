import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { XCircleIcon } from "@phosphor-icons/react/dist/csr/XCircle";
import { MinusCircleIcon } from "@phosphor-icons/react/dist/csr/MinusCircle";
import { HourglassIcon } from "@phosphor-icons/react/dist/csr/Hourglass";

// Initial grid data - some answered, some unanswered to animate
// Question 5, 10, 15, 20, 25 are essay questions (needs_review when answered)
const essayQuestions = [4, 9, 14, 19, 24]; // 0-indexed

const initialParticipants = [
  { name: "Sarah Chen", initials: "SC", color: "bg-blue-500", answers: ["correct", "correct", "correct", "wrong", "needs_review", "correct", "wrong", "correct", "correct", "needs_review", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered"] },
  { name: "James Wilson", initials: "JW", color: "bg-green-500", answers: ["correct", "correct", "wrong", "correct", "needs_review", "wrong", "correct", "correct", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered"] },
  { name: "Emily Davis", initials: "ED", color: "bg-purple-500", answers: ["correct", "wrong", "correct", "correct", "needs_review", "correct", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered"] },
  { name: "Michael Brown", initials: "MB", color: "bg-orange-500", answers: ["wrong", "correct", "correct", "wrong", "needs_review", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered"] },
  { name: "Lisa Anderson", initials: "LA", color: "bg-pink-500", answers: ["correct", "correct", "correct", "correct", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered"] },
  { name: "David Lee", initials: "DL", color: "bg-cyan-500", answers: ["correct", "correct", "correct", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered"] },
];

type Answer = "correct" | "wrong" | "unanswered" | "needs_review";

export function HomePagePreview() {
  // Combine participants + lastUpdated into one state to avoid two separate setState calls
  const [state, setState] = useState<{
    participants: typeof initialParticipants;
    lastUpdated: { row: number; col: number } | null;
  }>({ participants: initialParticipants, lastUpdated: null });

  // Auto-animate answers appearing
  useEffect(() => {
    const interval = setInterval(() => {
      setState((prev) => {
        const { participants } = prev;

        // Find all unanswered cells
        const unansweredCells: { row: number; col: number }[] = [];
        participants.forEach((p, rowIndex) => {
          p.answers.forEach((answer, colIndex) => {
            if (answer === "unanswered") {
              unansweredCells.push({ row: rowIndex, col: colIndex });
            }
          });
        });

        if (unansweredCells.length === 0) {
          // Reset to initial state when all answered
          return { participants: initialParticipants, lastUpdated: null };
        }

        // Pick a random unanswered cell (prefer earlier questions for realism)
        const eligibleCells = unansweredCells.filter((cell) => {
          const prevAnswer = participants[cell.row].answers[cell.col - 1];
          return cell.col === 0 || prevAnswer !== "unanswered";
        });

        if (eligibleCells.length === 0) return prev;

        const randomCell = eligibleCells[Math.floor(Math.random() * eligibleCells.length)];
        const newAnswer: Answer = essayQuestions.includes(randomCell.col)
          ? "needs_review"
          : Math.random() > 0.2 ? "correct" : "wrong";

        return {
          lastUpdated: randomCell,
          participants: participants.map((p, rowIndex) => {
            if (rowIndex !== randomCell.row) return p;
            return {
              ...p,
              answers: p.answers.map((a, colIndex) =>
                colIndex === randomCell.col ? newAnswer : a
              ),
            };
          }),
        };
      });
    }, 600); // New answer every 600ms

    return () => clearInterval(interval);
  }, []);

  const { participants, lastUpdated } = state;

  return (
    <div className="relative mx-auto max-w-4xl">
      <div className="rounded-xl border border-border bg-background overflow-hidden">
        {/* Browser Chrome */}
        <div className="h-9 border-b border-border flex items-center px-4 gap-2 bg-muted/50">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#FF5F57]" />
            <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
            <div className="w-3 h-3 rounded-full bg-[#28CA41]" />
          </div>
          <div className="flex-1 flex justify-center">
            <div className="text-xs text-muted-foreground bg-background px-4 py-1 rounded-md border border-border">
              evaly.io/app/tests/monitor
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 bg-muted/30">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-medium text-green-500">Live</span>
              </div>
              <span className="text-sm font-medium">Product Knowledge Assessment</span>
            </div>
            <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CheckCircleIcon className="size-3.5 text-emerald-500" weight="fill" />
                Correct
              </span>
              <span className="flex items-center gap-1.5">
                <XCircleIcon className="size-3.5 text-red-500" weight="fill" />
                Wrong
              </span>
              <span className="flex items-center gap-1.5">
                <HourglassIcon className="size-3.5 text-amber-500" weight="fill" />
                Review
              </span>
              <span className="flex items-center gap-1.5">
                <MinusCircleIcon className="size-3.5 text-muted-foreground/40" weight="fill" />
                Unanswered
              </span>
            </div>
          </div>

          {/* Question Progress Grid */}
          <div className="bg-background rounded-lg border border-border overflow-hidden">
            {/* Column headers */}
            <div className="flex gap-0.5 py-2 px-3 border-b border-border bg-muted/30">
              <div className="w-28 shrink-0" />
              {Array.from({ length: 25 }, (_, i) => (
                <div key={i} className="w-6 text-center text-[9px] text-muted-foreground font-medium">
                  {i + 1}
                </div>
              ))}
            </div>

            {/* Grid rows */}
            <div className="divide-y divide-border/50">
              {participants.map((participant, rowIndex) => (
                <div
                  key={participant.name}
                  className="flex items-center gap-0.5 py-2 px-3 hover:bg-muted/20 transition-colors"
                >
                  {/* Participant info */}
                  <div className="w-28 shrink-0 flex items-center gap-2">
                    <div className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-[9px] text-white font-medium",
                      participant.color
                    )}>
                      {participant.initials}
                    </div>
                    <span className="text-[11px] font-medium truncate">{participant.name}</span>
                  </div>

                  {/* Answer cells */}
                  {participant.answers.map((status, colIndex) => {
                    const isJustUpdated = lastUpdated?.row === rowIndex && lastUpdated?.col === colIndex;

                    return (
                      <motion.div
                        key={colIndex}
                        initial={false}
                        animate={isJustUpdated ? { scale: [1, 1.3, 1] } : { scale: 1 }}
                        transition={{ duration: 0.3 }}
                        className="w-6 h-6 flex items-center justify-center"
                      >
                        {status === "correct" && (
                          <CheckCircleIcon className="size-5 text-emerald-500" weight="fill" />
                        )}
                        {status === "wrong" && (
                          <XCircleIcon className="size-5 text-red-500" weight="fill" />
                        )}
                        {status === "needs_review" && (
                          <HourglassIcon className="size-5 text-amber-500" weight="fill" />
                        )}
                        {status === "unanswered" && (
                          <MinusCircleIcon className="size-5 text-muted-foreground/30" weight="fill" />
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Footer stats */}
          <div className="flex items-center justify-between mt-3 text-[10px] text-muted-foreground">
            <span>6 participants • 25 questions</span>
            <span>Avg. progress: {Math.round(
              participants.reduce((acc, p) =>
                acc + p.answers.filter(a => a !== "unanswered").length, 0
              ) / participants.length
            )} / 25</span>
          </div>
        </div>
      </div>
    </div>
  );
}
