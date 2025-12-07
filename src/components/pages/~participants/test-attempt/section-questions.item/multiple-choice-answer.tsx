import { useMutation, useQuery } from "convex/react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { QuestionOption } from "./types";

interface MultipleChoiceAnswerProps {
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  options: QuestionOption[] | undefined;
  allowMultipleAnswers?: boolean;
  htmlIdPrefix: string;
}

export function MultipleChoiceAnswer({
  questionId,
  testAttemptId,
  options,
  allowMultipleAnswers,
  htmlIdPrefix,
}: MultipleChoiceAnswerProps) {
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

  if (allowMultipleAnswers) {
    return (
      <MultiSelectOptions
        options={options}
        selectedIds={answer?.answerOptions || []}
        htmlIdPrefix={htmlIdPrefix}
        onSelect={(ids) => saveAnswer({ questionId, testAttemptId, answerOptions: ids })}
      />
    );
  }

  return (
    <SingleSelectOptions
      options={options}
      selectedId={answer?.answerOptions?.[0]}
      htmlIdPrefix={htmlIdPrefix}
      onSelect={(id) => saveAnswer({ questionId, testAttemptId, answerOptions: [id] })}
    />
  );
}

function MultiSelectOptions({
  options,
  selectedIds,
  htmlIdPrefix,
  onSelect,
}: {
  options: QuestionOption[];
  selectedIds: string[];
  htmlIdPrefix: string;
  onSelect: (ids: string[]) => void;
}) {
  const handleToggle = (optionId: string) => {
    const newIds = selectedIds.includes(optionId)
      ? selectedIds.filter(id => id !== optionId)
      : [...selectedIds, optionId];
    onSelect(newIds);
  };

  return (
    <div className="flex flex-col mt-2 gap-3">
      {options.map((option) => {
        const uniqueId = `${htmlIdPrefix}${option.id}`;
        const isChecked = selectedIds.includes(option.id);
        return (
          <div key={option.id} className="flex flex-row gap-3 group/checkboxes">
            <Checkbox
              id={uniqueId}
              checked={isChecked}
              onCheckedChange={() => handleToggle(option.id)}
              className="group-hover/checkboxes:border-primary/50 transition-colors"
            />
            <Label
              htmlFor={uniqueId}
              className="text-primary/70 leading-7 group-hover/checkboxes:text-primary -mt-0.5 transition-colors text-[15px] w-full"
            >
              {option.text}
            </Label>
          </div>
        );
      })}
    </div>
  );
}

function SingleSelectOptions({
  options,
  selectedId,
  htmlIdPrefix,
  onSelect,
}: {
  options: QuestionOption[];
  selectedId?: string;
  htmlIdPrefix: string;
  onSelect: (id: string) => void;
}) {
  return (
    <RadioGroup className="mt-2 gap-3" value={selectedId} onValueChange={onSelect}>
      {options.map((option) => {
        const uniqueId = `${htmlIdPrefix}${option.id}`;
        const isSelected = selectedId === option.id;
        return (
          <div key={option.id} className="flex flex-row gap-3 group/radiogroup">
            <RadioGroupItem
              value={option.id}
              id={uniqueId}
              className={cn(
                "group-hover/radiogroup:border-primary/50 transition-colors",
                isSelected ? "border-primary" : "border-border"
              )}
            />
            <Label
              htmlFor={uniqueId}
              className={cn(
                "leading-7 group-hover/radiogroup:text-primary -mt-1 transition-colors text-[15px] w-full",
                isSelected ? "text-primary" : "text-primary/80"
              )}
            >
              {option.text}
            </Label>
          </div>
        );
      })}
    </RadioGroup>
  );
}
