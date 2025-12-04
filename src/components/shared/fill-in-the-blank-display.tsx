import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { parseQuestionParts } from "@/lib/fill-in-the-blank";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { XIcon } from "@phosphor-icons/react/dist/csr/X";

interface BlankOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

/**
 * Display fill-in-the-blank question with inline blanks (read-only preview)
 * Used in QuestionCard for organizers to preview the question
 * Visual style matches the editor: characters on individual underlines with number badges
 */
export function FillInTheBlankPreview({
  questionText,
  options,
  showAnswers = false,
  className,
}: {
  questionText: string;
  options: BlankOption[];
  showAnswers?: boolean;
  className?: string;
}) {
  const parts = parseQuestionParts(questionText);
  const optionMap = new Map(options.map((o) => [o.id, o]));

  return (
    <span className={cn("leading-[2.4]", className)}>
      {parts.map((part, index) => {
        if (part.type === "text") {
          return <span key={index}>{part.content}</span>;
        }

        const option = part.blankId ? optionMap.get(part.blankId) : undefined;
        const blankNum = (part.blankIndex ?? 0) + 1;
        const answer = option?.text || "";

        return (
          <span
            key={index}
            className="relative inline-flex items-end mx-1 align-baseline"
          >
            {/* Number badge - top left */}
            <span className={cn(
              "absolute -top-2.5 -left-1 text-[9px] font-bold leading-none",
              answer
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-muted-foreground"
            )}>
              {blankNum}
            </span>

            {showAnswers && answer ? (
              /* Filled: Each character on its own underline */
              <span className="inline-flex items-end gap-px">
                {answer.split("").map((char, i) => (
                  <span
                    key={i}
                    className={cn(
                      "inline-flex flex-col items-center",
                      char === " " ? "w-1.5" : "w-[9px]"
                    )}
                  >
                    <span className="text-emerald-700 dark:text-emerald-300 font-medium text-sm leading-none">
                      {char === " " ? "\u00A0" : char}
                    </span>
                    <span className="w-full h-[1.5px] bg-emerald-500/50 mt-px" />
                  </span>
                ))}
              </span>
            ) : (
              /* Empty: Show underscores */
              <span className="inline-flex items-end gap-px">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className="inline-flex flex-col items-center w-[9px]"
                  >
                    <span className="text-transparent text-sm leading-none">_</span>
                    <span className="w-full h-[1.5px] bg-muted-foreground/40 mt-px" />
                  </span>
                ))}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

/**
 * Interactive fill-in-the-blank for participants to answer
 */
export function FillInTheBlankInput({
  questionText,
  answers,
  onAnswerChange,
  disabled = false,
  className,
}: {
  questionText: string;
  options: BlankOption[];
  answers: Record<string, string>;
  onAnswerChange: (blankId: string, value: string) => void;
  disabled?: boolean;
  className?: string;
}) {
  const parts = parseQuestionParts(questionText);

  return (
    <span className={cn("leading-loose", className)}>
      {parts.map((part, index) => {
        if (part.type === "text") {
          return <span key={index}>{part.content}</span>;
        }

        const blankId = part.blankId || "";
        const value = answers[blankId] || "";

        return (
          <Input
            key={index}
            value={value}
            onChange={(e) => onAnswerChange(blankId, e.target.value)}
            disabled={disabled}
            className="inline-flex w-32 h-7 mx-1 px-2 text-sm align-baseline"
            placeholder={`Blank ${(part.blankIndex ?? 0) + 1}`}
          />
        );
      })}
    </span>
  );
}

/**
 * Review display showing participant answers with correctness
 */
export function FillInTheBlankReviewDisplay({
  questionText,
  options,
  answers,
  className,
}: {
  questionText: string;
  options: BlankOption[];
  answers: Record<string, string>;
  className?: string;
}) {
  const parts = parseQuestionParts(questionText);
  const optionMap = new Map(options.map((o) => [o.id, o]));

  const normalizeText = (text: string) => text.trim().toLowerCase();

  return (
    <span className={cn("leading-loose", className)}>
      {parts.map((part, index) => {
        if (part.type === "text") {
          return <span key={index}>{part.content}</span>;
        }

        const blankId = part.blankId || "";
        const option = optionMap.get(blankId);
        const participantAnswer = answers[blankId] || "";
        const correctAnswer = option?.text || "";

        const isCorrect =
          participantAnswer &&
          normalizeText(participantAnswer) === normalizeText(correctAnswer);

        return (
          <span
            key={index}
            className={cn(
              "inline-flex items-center gap-1 mx-0.5 px-2 py-0.5 rounded text-sm border",
              isCorrect
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                : "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20"
            )}
          >
            {isCorrect ? (
              <CheckIcon className="size-3.5 shrink-0" />
            ) : (
              <XIcon className="size-3.5 shrink-0" />
            )}
            <span className="font-medium">
              {participantAnswer || (
                <span className="italic opacity-60">empty</span>
              )}
            </span>
            {!isCorrect && correctAnswer && (
              <span className="text-xs text-muted-foreground ml-1">
                → {correctAnswer}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

export default FillInTheBlankPreview;
