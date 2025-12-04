import { cn } from "@/lib/utils";
import { parseQuestionParts } from "@/lib/fill-in-the-blank";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { XIcon } from "@phosphor-icons/react/dist/csr/X";
import { useMemo } from "react";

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
    <span className={cn("custom-prose", className)}>
      {parts.map((part, index) => {
        if (part.type === "text") {
          return <span key={index}>{part.content}</span>;
        }

        const option = part.blankId ? optionMap.get(part.blankId) : undefined;
        const answer = option?.text || "";

        return (
          <span
            key={index}
            className="inline-flex items-end mx-1 align-baseline"
          >
            {showAnswers && answer ? (
              /* Filled: Each character on its own underline */
              <span className="inline-flex items-end gap-px">
                {answer.split("").map((char, i) => (
                  <span
                    key={i}
                    className={cn(
                      "inline-flex flex-col items-center",
                      char === " " ? "w-2" : "w-2.5"
                    )}
                  >
                    <span className="text-emerald-700 dark:text-emerald-300 font-medium text-base leading-none">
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
                    <span className="text-transparent text-base leading-none">_</span>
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
 * Uses underline-only styling for a worksheet-like experience
 */
export function FillInTheBlankInput({
  questionText,
  options,
  answers,
  onAnswerChange,
  onBlur,
  disabled = false,
  className,
}: {
  questionText: string;
  options: BlankOption[];
  answers: Record<string, string>;
  onAnswerChange: (blankId: string, value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const parts = parseQuestionParts(questionText);
  const optionMap = useMemo(() => new Map(options.map((o) => [o.id, o])), [options]);

  return (
    <span className={cn("leading-[2.2]", className)}>
      {parts.map((part, index) => {
        if (part.type === "text") {
          return <span key={index}>{part.content}</span>;
        }

        const blankId = part.blankId || "";
        const value = answers[blankId] || "";
        const option = optionMap.get(blankId);
        // Minimum placeholder width based on expected answer
        const minPlaceholder = "_".repeat(Math.max(4, Math.min(option?.text.length || 8, 20)));
        // Use value or placeholder for width measurement
        const displayText = value || minPlaceholder;

        return (
          <span key={index} className="relative inline-block mx-0.5">
            {/* Hidden span to measure text width */}
            <span className="invisible text-base font-bold px-1 whitespace-pre">{displayText}</span>
            {/* Actual input positioned on top */}
            <input
              type="text"
              value={value}
              onChange={(e) => onAnswerChange(blankId, e.target.value)}
              onBlur={onBlur}
              disabled={disabled}
              className={cn(
                "absolute inset-0 bg-transparent border-0 border-b-2 border-dashed",
                "border-muted-foreground/40 focus:border-primary focus:border-solid",
                "text-base font-bold py-0.5 px-1 outline-none transition-[border-color]",
                disabled && "opacity-50 cursor-not-allowed"
              )}
            />
          </span>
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
              "inline-flex items-center gap-1 mx-0.5 px-2 py-0.5 rounded text-base border",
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
              <span className="text-base text-muted-foreground ml-1">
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
