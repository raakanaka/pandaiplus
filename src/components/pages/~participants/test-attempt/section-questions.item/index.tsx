import { useState } from "react";
import { useQuery } from "convex/react";
import { useMutation as useTanstackMutation } from "@tanstack/react-query";
import { useConvexMutation } from "@convex-dev/react-query";
import { toast } from "sonner";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { FlagIcon } from "@phosphor-icons/react/dist/csr/Flag";
import { XIcon } from "@phosphor-icons/react/dist/csr/X";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RichContentRenderer } from "@/components/shared/rich-content-renderer";
import { cn, getErrorMessage } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";

import type { Question } from "./types";
import { MultipleChoiceAnswer } from "./multiple-choice-answer";
import { ImageChoiceAnswer } from "./image-choice-answer";
import { AudioChoiceAnswer } from "./audio-choice-answer";
import { TextFieldAnswer } from "./text-field-answer";
import { FillInTheBlankAnswer } from "./fill-in-the-blank-answer";
import { RankingAnswer } from "./ranking-answer";
import { LikertScaleAnswer, SliderScaleAnswer } from "./scale-answers";
import { AudioResponseAnswer, VideoResponseAnswer, FileUploadAnswer } from "./media-response-answers";

// Helper to format duration in seconds to a human-readable string
const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes === 0) return `${secs} sec`;
  if (secs === 0) return `${minutes} min`;
  return `${minutes} min ${secs} sec`;
};

interface SectionQuestionItemProps {
  question: Question;
  testAttemptId: Id<"testAttempt">;
  questionNumber: number;
}

export function SectionQuestionItem({
  question,
  testAttemptId,
  questionNumber,
}: SectionQuestionItemProps) {
  const questionId = question._id;
  const htmlIdPrefix = `q-${questionId}-`;

  // Fetch answer for flag status
  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId });
  const answer = answers?.find(a => a.questionId === questionId);
  const isFlagged = answer?.isFlagged;

  const [showSavedIndicator, setShowSavedIndicator] = useState(false);

  const { mutate: toggleFlagMutation, isPending: isFlagPending } = useTanstackMutation({
    mutationFn: useConvexMutation(api.participant.testAttemptAnswer.toggleFlag),
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to toggle flag"));
    },
  });

  return (
    <div className="group">
      {/* Header */}
      <div className="flex flex-row items-center mb-1 justify-between">
        <Label className="flex items-center gap-2">
          Question {questionNumber}
          {isFlagged && (
            <button
              type="button"
              onClick={() => toggleFlagMutation({ questionId, testAttemptId })}
              disabled={isFlagPending}
              className="flex items-center gap-1 text-xs font-medium text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full hover:bg-orange-200 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isFlagPending ? (
                <CircleNotchIcon className="size-3 animate-spin" />
              ) : (
                <FlagIcon weight="fill" className="size-3" />
              )}
              Marked
              {!isFlagPending && <XIcon className="size-3 ml-1" />}
            </button>
          )}
        </Label>
        <div
          className={cn(
            "flex flex-row gap-2 items-center transition-opacity duration-100",
            isFlagged || showSavedIndicator ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          )}
        >
          {showSavedIndicator && (
            <span className="text-xs text-muted-foreground animate-in fade-in duration-200 flex items-center">
              <CheckIcon className="size-3 mr-0.5" />
              Saved
            </span>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-xs" disabled={isFlagPending}>
                <DotsThreeIcon className="size-5" weight="bold" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => toggleFlagMutation({ questionId, testAttemptId })}
                disabled={isFlagPending}
              >
                {isFlagPending ? (
                  <CircleNotchIcon className="mr-2 size-4 animate-spin" />
                ) : (
                  <FlagIcon className="mr-2 size-4" weight={isFlagged ? "fill" : "regular"} />
                )}
                {isFlagged ? "Unmark" : "Mark for Review"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Question - Different display for fill-in-the-blank */}
      {question.type === "fill-the-blank" ? (
        <FillInTheBlankAnswer
          questionId={questionId}
          testAttemptId={testAttemptId}
          questionText={question.question}
          options={question.options || []}
          onSaveStateChange={setShowSavedIndicator}
        />
      ) : (
        <RichContentRenderer content={question.question} />
      )}

      {/* Type: Multiple Choice / Yes or No */}
      {(question.type === "multiple-choice" || question.type === "yes-or-no") && (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            {question.allowMultipleAnswers
              ? "Select all correct answers"
              : "Select the correct answer"}
          </Label>
          <MultipleChoiceAnswer
            questionId={questionId}
            testAttemptId={testAttemptId}
            options={question.options}
            allowMultipleAnswers={question.allowMultipleAnswers}
            htmlIdPrefix={htmlIdPrefix}
          />
        </div>
      )}

      {/* Type: Image Choice */}
      {question.type === "image-choice" && (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            {question.allowMultipleAnswers
              ? "Select all correct images"
              : "Select the correct image"}
          </Label>
          <ImageChoiceAnswer
            questionId={questionId}
            testAttemptId={testAttemptId}
            options={question.options}
            allowMultipleAnswers={question.allowMultipleAnswers}
          />
        </div>
      )}

      {/* Type: Audio Choice */}
      {question.type === "audio-choice" && (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            {question.allowMultipleAnswers
              ? "Select all correct audio options"
              : "Select the correct audio option"}
          </Label>
          <AudioChoiceAnswer
            questionId={questionId}
            testAttemptId={testAttemptId}
            options={question.options}
            allowMultipleAnswers={question.allowMultipleAnswers}
          />
        </div>
      )}

      {/* Type: Text Field */}
      {question.type === "text-field" && (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            Type your answer below
          </Label>
          <TextFieldAnswer
            questionId={questionId}
            testAttemptId={testAttemptId}
            settings={question.settings}
            onSaveStateChange={setShowSavedIndicator}
          />
        </div>
      )}

      {/* Type: Audio Response */}
      {question.type === "audio-response" && (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            Record your audio response (max {formatDuration(question.settings?.maxDurationSeconds ?? 600)})
          </Label>
          <AudioResponseAnswer
            questionId={questionId}
            testAttemptId={testAttemptId}
            maxDurationMs={(question.settings?.maxDurationSeconds ?? 600) * 1000}
            onSaveStateChange={setShowSavedIndicator}
          />
        </div>
      )}

      {/* Type: Video Response */}
      {question.type === "video-response" && (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            Record your video response (max {formatDuration(question.settings?.maxDurationSeconds ?? 600)})
          </Label>
          <VideoResponseAnswer
            questionId={questionId}
            testAttemptId={testAttemptId}
            maxDurationMs={(question.settings?.maxDurationSeconds ?? 600) * 1000}
            onSaveStateChange={setShowSavedIndicator}
          />
        </div>
      )}

      {/* Type: File Upload */}
      {question.type === "file-upload" && (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            Upload your file
          </Label>
          <FileUploadAnswer
            questionId={questionId}
            testAttemptId={testAttemptId}
            onSaveStateChange={setShowSavedIndicator}
          />
        </div>
      )}

      {/* Type: Likert Scale */}
      {question.type === "likert-scale" && (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            Select your response
          </Label>
          <LikertScaleAnswer
            questionId={questionId}
            testAttemptId={testAttemptId}
            settings={question.settings}
          />
        </div>
      )}

      {/* Type: Slider Scale */}
      {question.type === "slider-scale" && (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            Move the slider to select your response
          </Label>
          <SliderScaleAnswer
            questionId={questionId}
            testAttemptId={testAttemptId}
            settings={question.settings}
          />
        </div>
      )}

      {/* Type: Ranking */}
      {question.type === "ranking" && (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            Drag items to rank them in order
          </Label>
          <RankingAnswer
            questionId={questionId}
            testAttemptId={testAttemptId}
            options={question.options}
          />
        </div>
      )}
    </div>
  );
}

export default SectionQuestionItem;
