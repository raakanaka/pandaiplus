import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { parseQuestionParts } from "@/lib/fill-in-the-blank";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { QuestionOption, WithSaveState } from "./types";

interface FillInTheBlankAnswerProps extends WithSaveState {
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  questionText: string;
  options: QuestionOption[];
}

export function FillInTheBlankAnswer({
  questionId,
  testAttemptId,
  questionText,
  options,
  onSaveStateChange,
}: FillInTheBlankAnswerProps) {
  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId });
  const answer = answers?.find(a => a.questionId === questionId);

  const parseStoredAnswers = useCallback((): Record<string, string> => {
    if (!answer?.answerText) return {};
    try {
      return JSON.parse(answer.answerText);
    } catch {
      return {};
    }
  }, [answer?.answerText]);

  const [localAnswers, setLocalAnswers] = useState<Record<string, string>>(parseStoredAnswers);
  const [isSaving, setIsSaving] = useState(false);
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const optionMap = useMemo(() => new Map(options.map(o => [o.id, o])), [options]);
  const saveAnswer = useMutation(api.participant.testAttemptAnswer.setAnswer);

  useEffect(() => {
    setLocalAnswers(parseStoredAnswers());
  }, [parseStoredAnswers]);

  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
    };
  }, []);

  const handleBlankChange = useCallback((blankId: string, value: string) => {
    setLocalAnswers(prev => ({ ...prev, [blankId]: value }));
  }, []);

  const storedAnswers = parseStoredAnswers();
  const hasChanges = JSON.stringify(localAnswers) !== JSON.stringify(storedAnswers);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      await saveAnswer({ questionId, testAttemptId, answerText: JSON.stringify(localAnswers) });
      onSaveStateChange?.(true);
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
      savedTimeoutRef.current = setTimeout(() => onSaveStateChange?.(false), 1500);
    } finally {
      setIsSaving(false);
    }
  }, [localAnswers, saveAnswer, questionId, testAttemptId, onSaveStateChange]);

  const handleBlur = useCallback(() => {
    if (hasChanges) handleSave();
  }, [hasChanges, handleSave]);

  const parts = parseQuestionParts(questionText);

  return (
    <div className="space-y-2">
      <p className="text-sm leading-[2.2]">
        {parts.map((part, index) => {
          if (part.type === "text") {
            return <span key={index}>{part.content}</span>;
          }

          const blankId = part.blankId || "";
          const value = localAnswers[blankId] || "";
          const option = optionMap.get(blankId);
          const minPlaceholder = "_".repeat(Math.max(4, Math.min(option?.text.length || 8, 20)));
          const displayText = value || minPlaceholder;

          return (
            <span key={index} className="relative inline-block mx-0.5">
              <span className="invisible text-sm font-bold px-1 whitespace-pre">{displayText}</span>
              <input
                type="text"
                value={value}
                onChange={(e) => handleBlankChange(blankId, e.target.value)}
                onBlur={handleBlur}
                disabled={isSaving}
                className={cn(
                  "absolute inset-0 bg-transparent border-0 border-b-2 border-dashed",
                  "border-muted-foreground/40 focus:border-primary focus:border-solid",
                  "text-sm font-bold py-0.5 px-1 outline-none transition-[border-color]"
                )}
              />
            </span>
          );
        })}
      </p>

      {hasChanges && (
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isSaving} variant="ghost" size="sm" className="h-6 text-xs px-2">
            {isSaving ? (
              <CircleNotchIcon className="size-3 animate-spin mr-1" />
            ) : (
              <CheckIcon className="size-3 mr-1" />
            )}
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      )}
    </div>
  );
}
