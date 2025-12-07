import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { QuestionSettings } from "./types";

const DEFAULT_LIKERT_LABELS: Record<number, string[]> = {
  3: ["Disagree", "Neutral", "Agree"],
  4: ["Strongly Disagree", "Disagree", "Agree", "Strongly Agree"],
  5: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"],
  7: ["Strongly Disagree", "Disagree", "Somewhat Disagree", "Neutral", "Somewhat Agree", "Agree", "Strongly Agree"],
};

interface LikertScaleAnswerProps {
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  settings?: QuestionSettings;
}

export function LikertScaleAnswer({ questionId, testAttemptId, settings }: LikertScaleAnswerProps) {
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

  const scalePoints = settings?.likertScalePoints ?? 5;
  const labels = settings?.likertLabels || DEFAULT_LIKERT_LABELS[scalePoints] || Array.from({ length: scalePoints }, (_, i) => `${i + 1}`);
  const selectedValue = answer?.answerOptions?.[0];

  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {labels.map((label, index) => {
          const value = index.toString();
          const isSelected = selectedValue === value;
          return (
            <Button
              key={index}
              type="button"
              variant={isSelected ? "default" : "secondary"}
              size="sm"
              rounded
              onClick={() => saveAnswer({ questionId, testAttemptId, answerOptions: [value] })}
            >
              {label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

interface SliderScaleAnswerProps {
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  settings?: QuestionSettings;
}

export function SliderScaleAnswer({ questionId, testAttemptId, settings }: SliderScaleAnswerProps) {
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

  const min = settings?.sliderMin ?? 0;
  const max = settings?.sliderMax ?? 10;
  const step = settings?.sliderStep ?? 1;
  const minLabel = settings?.sliderMinLabel;
  const maxLabel = settings?.sliderMaxLabel;

  const currentValue = answer?.answerOptions?.[0] ? parseFloat(answer.answerOptions[0]) : undefined;
  const [localValue, setLocalValue] = useState<number | undefined>(currentValue);

  useEffect(() => {
    setLocalValue(currentValue);
  }, [currentValue]);

  const displayValue = localValue ?? Math.round((min + max) / 2 / step) * step;
  const hasAnswer = currentValue !== undefined;

  return (
    <div className="mt-4 space-y-2">
      <Slider
        value={[displayValue]}
        min={min}
        max={max}
        step={step}
        onValueChange={([v]) => setLocalValue(v)}
        onValueCommit={([v]) => saveAnswer({ questionId, testAttemptId, answerOptions: [v.toString()] })}
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{minLabel || min}</span>
        <span className={cn("text-sm font-semibold text-foreground", !hasAnswer && "text-muted-foreground")}>
          {hasAnswer ? (step < 1 ? displayValue.toFixed(1) : displayValue) : "Slide to select"}
        </span>
        <span>{maxLabel || max}</span>
      </div>
    </div>
  );
}
