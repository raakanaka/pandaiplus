import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { useState, useEffect, useRef } from "react";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";

const CardQuestion = ({
  question,
  answers,
  attemptId,
  testId
}: {
  question: DataModel["question"]["document"];
  answers?: DataModel["testAttemptAnswer"]["document"];
  attemptId: Id<"testAttempt">;
  testId: Id<"test">
}) => {
  // Text field state
  const [textValue, setTextValue] = useState(answers?.answerText || "");
  const [isSaving, setIsSaving] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update text value when answers change (from optimistic updates or refetch)
  useEffect(() => {
    if (answers?.answerText !== undefined) {
      setTextValue(answers.answerText);
    }
  }, [answers?.answerText]);

  const setAnswer = useMutation(
    api.participant.testAttemptAnswer.setAnswer
  ).withOptimisticUpdate((localStore, args) => {
    const existingAnswers = localStore.getQuery(
      api.participant.testAttemptAnswer.getByAttemptId,
      {
        testAttemptId: attemptId as Id<"testAttempt">,
      }
    );

    if (existingAnswers) {
      localStore.setQuery(
        api.participant.testAttemptAnswer.getByAttemptId,
        {
          testAttemptId: attemptId as Id<"testAttempt">,
        },
        existingAnswers.map((answer) => {
          if (answer.questionId === question._id) {
            return { ...answer, ...args };
          }
          return answer;
        })
      );
    }
  });

  const handleSubmitAnswer = ({
    answerOptions,
    answerText,
  }: {
    answerOptions?: string[];
    answerText?: string;
  }) => {
    setAnswer({
      testAttemptId: attemptId as Id<"testAttempt">,
      testSectionId: question.referenceId as Id<"testSection">,
      questionId: question._id,
      answerOptions,
      answerText,
      testId
    });
  };

  // Debounced save for text fields
  const saveTextAnswer = async (text: string) => {
    setIsSaving(true);
    setShowSaved(false);

    try {
      await handleSubmitAnswer({ answerText: text });
      setIsSaving(false);
      setShowSaved(true);

      // Hide "saved" indicator after 2 seconds
      setTimeout(() => setShowSaved(false), 2000);
    } catch (error) {
      setIsSaving(false);
      console.error("Failed to save text answer:", error);
    }
  };

  const handleTextChange = (value: string) => {
    setTextValue(value);

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Debounce save by 1 second
    saveTimeoutRef.current = setTimeout(() => {
      saveTextAnswer(value);
    }, 1000);
  };

  const handleTextBlur = () => {
    // Save immediately on blur if there's a pending save
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTextAnswer(textValue);
    }
  };
  return (
    <div className="border-b pb-6 sm:pb-8 last:border-b-0">
      <div className="flex flex-row justify-between items-center mb-2">
        <span className="text-xs sm:text-sm text-muted-foreground font-medium">
          Question {question.order}
        </span>
        <span className="text-xs sm:text-sm text-muted-foreground flex flex-row gap-1.5 items-center">
          {isSaving && (
            <>
              <CircleNotchIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 animate-spin" />
              <span className="hidden sm:inline">Saving...</span>
            </>
          )}
          {showSaved && !isSaving && (
            <>
              <CheckIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-green-600" />
              <span className="hidden sm:inline">Saved</span>
            </>
          )}
        </span>
      </div>
      <div
        className="custom-prose prose-sm sm:prose-base max-w-none"
        dangerouslySetInnerHTML={{
          __html: question.question ?? "No question found",
        }}
      />

      {/* Option-based question */}
      {question.type === "multiple-choice" || question.type === "yes-or-no" ? (
        <div className="flex flex-col mt-4 gap-2.5 sm:gap-3">
          {question.options?.map((option) => (
            <button
              key={option.id}
              onClick={() => handleSubmitAnswer({ answerOptions: [option.id] })}
              className={cn(
                "w-full h-auto border rounded-md py-3 sm:py-2.5 px-3 sm:px-4 text-start transition-all touch-manipulation active:scale-[0.98]",
                answers?.answerOptions?.includes(option.id)
                  ? "border-primary bg-secondary ring-2 ring-primary/20"
                  : "border-border hover:border-primary/50 active:border-primary active:bg-primary/5"
              )}
            >
              <div
                className={cn(
                  "custom-prose prose-sm sm:prose-base max-w-full",
                )}
                dangerouslySetInnerHTML={{
                  __html: option.text ?? "No option found",
                }}
              />
            </button>
          ))}
        </div>
      ) : null}

      {/* Text-based question */}
      {question.type === "text-field" ? (
        <div className="flex flex-col gap-3 mt-4">
          <Textarea
            value={textValue}
            onChange={(e) => handleTextChange(e.target.value)}
            onBlur={handleTextBlur}
            className="resize-none lg:text-base p-4 min-h-[120px]"
            placeholder="Type your answer here..."
            disabled={isSaving}
          />
          <p className="text-xs text-muted-foreground">
            Your answer will be saved automatically as you type.
          </p>
        </div>
      ) : null}
    </div>
  );
};

export default CardQuestion;
