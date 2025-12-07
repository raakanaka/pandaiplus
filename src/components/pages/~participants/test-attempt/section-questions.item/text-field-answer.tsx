import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { QuestionSettings, WithSaveState } from "./types";

interface TextFieldAnswerProps extends WithSaveState {
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  settings?: QuestionSettings;
}

export function TextFieldAnswer({
  questionId,
  testAttemptId,
  settings,
  onSaveStateChange,
}: TextFieldAnswerProps) {
  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId });
  const answer = answers?.find(a => a.questionId === questionId);

  const [localText, setLocalText] = useState(answer?.answerText || "");
  const [isSaving, setIsSaving] = useState(false);
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const placeholder = settings?.placeholderText || "Type your answer here...";
  const minChars = settings?.minCharacterLimit;
  const maxChars = settings?.maxCharacterLimit;
  const charCount = localText.length;
  const isTooShort = minChars !== undefined && charCount < minChars;
  const isTooLong = maxChars !== undefined && charCount > maxChars;
  const hasValidationError = isTooShort || isTooLong;

  const saveAnswer = useMutation(api.participant.testAttemptAnswer.setAnswer);

  useEffect(() => {
    setLocalText(answer?.answerText || "");
  }, [answer?.answerText]);

  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
    };
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveAnswer({ questionId, testAttemptId, answerText: localText });
      onSaveStateChange?.(true);
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
      savedTimeoutRef.current = setTimeout(() => onSaveStateChange?.(false), 1500);
    } finally {
      setIsSaving(false);
    }
  };

  const hasChanges = localText !== (answer?.answerText || "");

  return (
    <div className="mt-2 relative">
      <Textarea
        value={localText}
        onChange={(e) => {
          if (maxChars !== undefined && e.target.value.length > maxChars) return;
          setLocalText(e.target.value);
        }}
        onBlur={() => hasChanges && handleSave()}
        placeholder={placeholder}
        className={cn("min-h-[120px] pb-10", hasValidationError && "border-destructive focus-visible:ring-destructive")}
        disabled={isSaving}
      />
      <div className="absolute bottom-3 left-3 text-xs text-muted-foreground">
        {(minChars !== undefined || maxChars !== undefined) && (
          <span className={cn(hasValidationError && "text-destructive")}>
            {charCount}
            {minChars !== undefined && maxChars !== undefined
              ? ` / ${minChars}-${maxChars}`
              : maxChars !== undefined
                ? ` / ${maxChars}`
                : ` (min ${minChars})`}
            {" characters"}
          </span>
        )}
      </div>
      {hasChanges && (
        <div className="absolute bottom-3 right-3">
          <Button onClick={handleSave} disabled={isSaving} size="sm" className="h-7">
            {isSaving ? (
              <>
                <CircleNotchIcon className="animate-spin mr-2" />
                Saving...
              </>
            ) : (
              "Save Answer"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
