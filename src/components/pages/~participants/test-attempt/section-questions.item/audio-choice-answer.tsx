import { useMutation, useQuery } from "convex/react";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { AudioPlayer } from "@/components/ui/audio-player";
import { cn } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { QuestionOption } from "./types";

interface AudioChoiceAnswerProps {
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  options: QuestionOption[] | undefined;
  allowMultipleAnswers?: boolean;
}

export function AudioChoiceAnswer({
  questionId,
  testAttemptId,
  options,
  allowMultipleAnswers,
}: AudioChoiceAnswerProps) {
  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId });
  const answer = answers?.find(a => a.questionId === questionId);

  const saveAnswer = useMutation(api.participant.testAttemptAnswer.setAnswer).withOptimisticUpdate(
    (localStore, args) => {
      const current = localStore.getQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId });
      if (!current) return;

      const idx = current.findIndex(a => a.questionId === questionId);
      if (idx >= 0) {
        const updated = [...current];
        updated[idx] = { ...updated[idx], answerOptions: args.answerOptions };
        localStore.setQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId }, updated);
      } else {
        localStore.setQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId }, [
          ...current,
          {
            _id: `temp_${questionId}` as Id<"testAttemptAnswer">,
            _creationTime: Date.now(),
            testId: "" as Id<"test">,
            testAttemptId,
            questionId,
            testSectionId: "" as Id<"testSection">,
            answerOptions: args.answerOptions,
          },
        ]);
      }
    }
  );

  if (!options) return null;

  const selectedIds = answer?.answerOptions || [];

  const handleClick = (optionId: string) => {
    if (allowMultipleAnswers) {
      const newIds = selectedIds.includes(optionId)
        ? selectedIds.filter(id => id !== optionId)
        : [...selectedIds, optionId];
      saveAnswer({ questionId, testAttemptId, answerOptions: newIds });
    } else {
      saveAnswer({ questionId, testAttemptId, answerOptions: [optionId] });
    }
  };

  return (
    <div className="flex flex-col gap-3 mt-3">
      {options.map((option, index) => {
        const isSelected = selectedIds.includes(option.id);
        return (
          <div
            key={option.id}
            className={cn(
              "flex items-center gap-3 p-3 rounded-lg border transition-all",
              isSelected ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground/50"
            )}
          >
            <button
              type="button"
              onClick={() => handleClick(option.id)}
              className={cn(
                "h-5 w-5 shrink-0 flex items-center justify-center transition-colors",
                allowMultipleAnswers ? "rounded-sm border-2" : "rounded-full border-2",
                isSelected
                  ? allowMultipleAnswers
                    ? "bg-primary border-primary"
                    : "border-primary bg-background"
                  : "bg-background border-muted-foreground/50"
              )}
            >
              {isSelected && (
                allowMultipleAnswers
                  ? <CheckIcon className="h-3 w-3 text-primary-foreground" weight="bold" />
                  : <div className="h-2.5 w-2.5 rounded-full bg-primary" />
              )}
            </button>

            <div className="flex-1 flex flex-col gap-1 min-w-0">
              {option.text ? (
                <span className="text-sm font-medium">{option.text}</span>
              ) : (
                <span className="text-sm text-muted-foreground">Audio {String.fromCharCode(65 + index)}</span>
              )}
              {option.mediaUrl && <AudioPlayer src={option.mediaUrl} className="max-w-full" />}
            </div>
          </div>
        );
      })}
    </div>
  );
}
