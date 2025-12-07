import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Image } from "@/components/ui/image";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { cn, getErrorMessage } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { FlagIcon } from "@phosphor-icons/react/dist/csr/Flag";
import { XIcon } from "@phosphor-icons/react/dist/csr/X";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { useMutation } from "@tanstack/react-query";
import { useConvexMutation } from "@convex-dev/react-query";
import { useQuery } from "convex/react";
import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import type { NonUndefined } from "react-hook-form";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { MagnifyingGlassPlusIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlassPlus";
import { AudioPlayer } from "@/components/ui/audio-player";
import { parseQuestionParts } from "@/lib/fill-in-the-blank";
import { RichContentRenderer } from "@/components/shared/rich-content-renderer";
import { AudioRecorder } from "@/components/ui/audio-recorder";
import { VideoRecorder } from "@/components/ui/video-recorder";
import { FileUploader } from "@/components/ui/file-uploader";
import { useParticipantAudioUpload } from "@/hooks/use-participant-audio-upload";
import { useParticipantVideoUpload } from "@/hooks/use-participant-video-upload";
import { useParticipantFileUpload } from "@/hooks/use-participant-file-upload";

// Helper to format duration in seconds to a human-readable string
const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes === 0) return `${secs} sec`;
  if (secs === 0) return `${minutes} min`;
  return `${minutes} min ${secs} sec`;
};

const SectionQuestionItem = ({
  question,
  answer,
  testAttemptId,
  questionNumber,
}: {
  question: DataModel["question"]["document"];
  answer?: DataModel["testAttemptAnswer"]["document"];
  testAttemptId: Id<"testAttempt">;
  questionNumber: number;
}) => {
  // Create unique prefix for HTML IDs to avoid collisions across questions
  const htmlIdPrefix = `q-${question._id}-`;
  // Using TanStack Query mutations for all answer operations
  const { mutate: setAnswerMutation, isPending: isAnswerPending } = useMutation({
    mutationFn: useConvexMutation(api.participant.testAttemptAnswer.setAnswer),
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to save answer"));
    }
  });

  const { mutate: toggleFlagMutation, isPending: isFlagPending } = useMutation({
    mutationFn: useConvexMutation(api.participant.testAttemptAnswer.toggleFlag),
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to toggle flag"));
    }
  });

  const isFlagged = answer?.isFlagged;
  const [showSavedIndicator, setShowSavedIndicator] = useState(false);

  return (
    <div className="group">
      {/* Header */}
      <div className="flex flex-row items-center mb-1 justify-between">
        <Label className="flex items-center gap-2">
          Question {questionNumber}
          {isFlagged && (
            <button
              type="button"
              onClick={() => {
                toggleFlagMutation({
                  questionId: question._id,
                  testAttemptId: testAttemptId,
                });
              }}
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
        <div className={cn(
          "flex flex-row gap-2 items-center transition-opacity duration-100",
          isFlagged || showSavedIndicator ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )}>
          {/* Saved indicator */}
          {showSavedIndicator && (
            <span className="text-xs text-muted-foreground animate-in fade-in duration-200 flex items-center">
              <CheckIcon className="size-3 mr-0.5" />
              Saved
            </span>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant={"ghost"} size={"icon-xs"} disabled={isFlagPending}>
                <DotsThreeIcon className="size-5" weight="bold" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  toggleFlagMutation({
                    questionId: question._id,
                    testAttemptId: testAttemptId,
                  });
                }}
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
        /* Fill in the Blank: Show question with inline input fields */
        <FillInTheBlankQuestion
          questionText={question.question}
          options={question.options || []}
          answer={answer}
          questionId={question._id}
          testAttemptId={testAttemptId}
          onSaveStateChange={setShowSavedIndicator}
        />
      ) : (
        /* Standard question display */
        <RichContentRenderer content={question.question} />
      )}

      {/* Type: Multiple Choice */}
      {question.type === "multiple-choice" || question.type === "yes-or-no" ? (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            {question.allowMultipleAnswers
              ? "Select all correct answers"
              : "Select the correct answer"}
          </Label>

          {question.allowMultipleAnswers ? (
            <MultipleChoiceMultiOptions
              options={question.options ?? []}
              answer={answer}
              isDisabled={isAnswerPending}
              htmlIdPrefix={htmlIdPrefix}
              onAnswerChange={(options) => {
                setAnswerMutation({
                  questionId: question._id,
                  testAttemptId: testAttemptId,
                  answerOptions: options.map((option) => option.id),
                });
              }}
            />
          ) : (
            <MultipleChoiceSingleOption
              options={question.options}
              answer={answer}
              isDisabled={isAnswerPending}
              htmlIdPrefix={htmlIdPrefix}
              onAnswerChange={(option) => {
                setAnswerMutation({
                  questionId: question._id,
                  testAttemptId: testAttemptId,
                  answerOptions: [option.id],
                });
              }}
            />
          )}
        </div>
      ) : null}

      {/* Type: Image Choice */}
      {question.type === "image-choice" ? (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            {question.allowMultipleAnswers
              ? "Select all correct images"
              : "Select the correct image"}
          </Label>

          {question.allowMultipleAnswers ? (
            <ImageChoiceMultiOptions
              options={question.options ?? []}
              answer={answer}
              isDisabled={isAnswerPending}
              onAnswerChange={(options) => {
                setAnswerMutation({
                  questionId: question._id,
                  testAttemptId: testAttemptId,
                  answerOptions: options.map((option) => option.id),
                });
              }}
            />
          ) : (
            <ImageChoiceSingleOption
              options={question.options}
              answer={answer}
              isDisabled={isAnswerPending}
              onAnswerChange={(option) => {
                setAnswerMutation({
                  questionId: question._id,
                  testAttemptId: testAttemptId,
                  answerOptions: [option.id],
                });
              }}
            />
          )}
        </div>
      ) : null}

      {/* Type: Audio Choice */}
      {question.type === "audio-choice" ? (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            {question.allowMultipleAnswers
              ? "Select all correct audio options"
              : "Select the correct audio option"}
          </Label>

          {question.allowMultipleAnswers ? (
            <AudioChoiceMultiOptions
              options={question.options ?? []}
              answer={answer}
              isDisabled={isAnswerPending}
              onAnswerChange={(options) => {
                setAnswerMutation({
                  questionId: question._id,
                  testAttemptId: testAttemptId,
                  answerOptions: options.map((option) => option.id),
                });
              }}
            />
          ) : (
            <AudioChoiceSingleOption
              options={question.options}
              answer={answer}
              isDisabled={isAnswerPending}
              onAnswerChange={(option) => {
                setAnswerMutation({
                  questionId: question._id,
                  testAttemptId: testAttemptId,
                  answerOptions: [option.id],
                });
              }}
            />
          )}
        </div>
      ) : null}

      {/* Type: Text Field */}
      {question.type === "text-field" ? (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            Type your answer below
          </Label>
          <TextFieldAnswer
            answer={answer}
            questionId={question._id}
            testAttemptId={testAttemptId}
            onSaveStateChange={setShowSavedIndicator}
            settings={question.settings}
          />
        </div>
      ) : null}

      {/* Type: Audio Response */}
      {question.type === "audio-response" ? (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            Record your audio response (max {formatDuration(question.settings?.maxDurationSeconds ?? 600)})
          </Label>
          <AudioResponseAnswer
            answer={answer}
            questionId={question._id}
            testAttemptId={testAttemptId}
            onSaveStateChange={setShowSavedIndicator}
            maxDurationMs={(question.settings?.maxDurationSeconds ?? 600) * 1000}
          />
        </div>
      ) : null}

      {/* Type: Video Response */}
      {question.type === "video-response" ? (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            Record your video response (max {formatDuration(question.settings?.maxDurationSeconds ?? 600)})
          </Label>
          <VideoResponseAnswer
            answer={answer}
            questionId={question._id}
            testAttemptId={testAttemptId}
            onSaveStateChange={setShowSavedIndicator}
            maxDurationMs={(question.settings?.maxDurationSeconds ?? 600) * 1000}
          />
        </div>
      ) : null}

      {/* Type: File Upload */}
      {question.type === "file-upload" ? (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            Upload your file
          </Label>
          <FileUploadAnswer
            answer={answer}
            questionId={question._id}
            testAttemptId={testAttemptId}
            onSaveStateChange={setShowSavedIndicator}
          />
        </div>
      ) : null}

      {/* Type: Likert Scale */}
      {question.type === "likert-scale" ? (
        <div className="mt-2">
          <Label className="text-muted-foreground text-xs font-normal">
            Select your response
          </Label>
          <LikertScaleAnswer
            answer={answer}
            questionId={question._id}
            testAttemptId={testAttemptId}
            settings={question.settings}
            isDisabled={isAnswerPending}
            onAnswerChange={(value) => {
              setAnswerMutation({
                questionId: question._id,
                testAttemptId: testAttemptId,
                answerOptions: [value],
              });
            }}
          />
        </div>
      ) : null}
    </div>
  );
};

const TextFieldAnswer = ({
  answer,
  questionId,
  testAttemptId,
  onSaveStateChange,
  settings,
}: {
  answer?: DataModel["testAttemptAnswer"]["document"];
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  onSaveStateChange?: (showSaved: boolean) => void;
  settings?: DataModel["question"]["document"]["settings"];
}) => {
  const [localText, setLocalText] = useState(answer?.answerText || "");
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Extract settings
  const placeholder = settings?.placeholderText || "Type your answer here...";
  const minChars = settings?.minCharacterLimit;
  const maxChars = settings?.maxCharacterLimit;
  const charCount = localText.length;

  // Validation
  const isTooShort = minChars !== undefined && charCount < minChars;
  const isTooLong = maxChars !== undefined && charCount > maxChars;
  const hasValidationError = isTooShort || isTooLong;

  // Use TanStack Query mutation for better state management
  const { mutate: saveAnswer, isPending: isSaving } = useMutation({
    mutationFn: useConvexMutation(api.participant.testAttemptAnswer.setAnswer),
    onSuccess: () => {
      // Show subtle saved indicator via callback
      onSaveStateChange?.(true);
      if (savedTimeoutRef.current) {
        clearTimeout(savedTimeoutRef.current);
      }
      savedTimeoutRef.current = setTimeout(() => onSaveStateChange?.(false), 1500);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to save answer"));
    }
  });

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) {
        clearTimeout(savedTimeoutRef.current);
      }
    };
  }, []);

  // Update local state if answer changes from outside (e.g. initial load or navigation)
  useEffect(() => {
    setLocalText(answer?.answerText || "");
  }, [answer?.answerText]);

  const handleSave = () => {
    saveAnswer({
      questionId,
      testAttemptId,
      answerText: localText,
    });
  };

  const hasChanges = localText !== (answer?.answerText || "");

  return (
    <div className="mt-2 relative">
      <Textarea
        value={localText}
        onChange={(e) => {
          // If max limit is set, prevent typing beyond it
          if (maxChars !== undefined && e.target.value.length > maxChars) {
            return;
          }
          setLocalText(e.target.value);
        }}
        onBlur={() => {
          if (hasChanges) {
            handleSave();
          }
        }}
        placeholder={placeholder}
        className={cn(
          "min-h-[120px] pb-10",
          hasValidationError && "border-destructive focus-visible:ring-destructive"
        )}
        disabled={isSaving}
      />
      {/* Character count and limits */}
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
          <Button
            onClick={handleSave}
            disabled={isSaving}
            size="sm"
            className="h-7"
          >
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
};

const MultipleChoiceMultiOptions = ({
  options,
  answer,
  onAnswerChange,
  isDisabled,
  htmlIdPrefix,
}: {
  options: NonUndefined<DataModel["question"]["document"]["options"]>;
  answer?: DataModel["testAttemptAnswer"]["document"];
  onAnswerChange: (
    options: NonUndefined<DataModel["question"]["document"]["options"]>
  ) => void;
  isDisabled?: boolean;
  htmlIdPrefix: string;
}) => {
  const handleCheckboxChange = (
    option: NonUndefined<DataModel["question"]["document"]["options"]>[number]
  ) => {
    const currentOptions = answer?.answerOptions || [];
    // Map selected answerOption ids back to full option objects
    const currentSelectedOptions = options.filter((opt) =>
      currentOptions.includes(opt.id)
    );

    let updatedOptions;
    if (currentOptions.includes(option.id)) {
      // Remove unchecked option from selected options
      updatedOptions = currentSelectedOptions.filter(
        (opt) => opt.id !== option.id
      );
    } else {
      // Add newly checked option to selected options
      updatedOptions = [...currentSelectedOptions, option];
    }
    onAnswerChange(updatedOptions);
  };
  return (
    <div className="flex flex-col mt-2 gap-3">
      {options?.map((option) => {
        const uniqueId = `${htmlIdPrefix}${option.id}`;
        return (
          <div key={option.id} className="flex flex-row gap-3 group/checkboxes">
            <Checkbox
              id={uniqueId}
              checked={answer?.answerOptions?.includes(option.id)}
              onCheckedChange={(checked) => {
                if (checked) {
                  handleCheckboxChange(option);
                } else {
                  handleCheckboxChange(option);
                }
              }}
              className="group-hover/checkboxes:border-primary/50 transition-colors"
              disabled={isDisabled}
            />
            <Label
              htmlFor={uniqueId}
              className={cn(
                "text-primary/70 leading-7 group-hover/checkboxes:text-primary -mt-0.5 transition-colors text-[15px] w-full",
                isDisabled && "opacity-80 cursor-wait"
              )}
            >
              {option.text}
            </Label>
          </div>
        );
      })}
    </div>
  );
};

const MultipleChoiceSingleOption = ({
  options,
  answer,
  onAnswerChange,
  isDisabled,
  htmlIdPrefix,
}: {
  options: DataModel["question"]["document"]["options"];
  answer?: DataModel["testAttemptAnswer"]["document"];
  onAnswerChange: (
    option: NonUndefined<DataModel["question"]["document"]["options"]>[number]
  ) => void;
  isDisabled?: boolean;
  htmlIdPrefix: string;
}) => {
  return (
    <RadioGroup
      className="mt-2 gap-3"
      value={answer?.answerOptions?.[0]}
      onValueChange={(value) => {
        const option = options?.find((option) => option.id === value);
        if (!option) return;

        onAnswerChange(option);
      }}
      disabled={isDisabled}
    >
      {options?.map((option) => {
        const uniqueId = `${htmlIdPrefix}${option.id}`;
        return (
          <div key={option.id} className="flex flex-row gap-3 group/radiogroup">
            <RadioGroupItem
              value={option.id}
              id={uniqueId}
              className={cn(
                "group-hover/radiogroup:border-primary/50 transition-colors",
                answer?.answerOptions?.[0] === option.id
                  ? "border-primary"
                  : "border-border"
              )}
              disabled={isDisabled}
            />
            <Label
              htmlFor={uniqueId}
              className={cn(
                "leading-7 group-hover/radiogroup:text-primary -mt-1 transition-colors text-[15px] w-full",
                answer?.answerOptions?.[0] === option.id
                  ? "text-primary"
                  : "text-primary/80",
                isDisabled && "opacity-80 cursor-wait"
              )}
            >
              {option.text}
            </Label>
          </div>
        );
      })}
    </RadioGroup>
  );
};

/**
 * Image Choice Multi Options Component
 * Renders a flex grid of image options with checkboxes for multiple selection
 */
const ImageChoiceMultiOptions = ({
  options,
  answer,
  onAnswerChange,
  isDisabled,
}: {
  options: NonUndefined<DataModel["question"]["document"]["options"]>;
  answer?: DataModel["testAttemptAnswer"]["document"];
  onAnswerChange: (
    options: NonUndefined<DataModel["question"]["document"]["options"]>
  ) => void;
  isDisabled?: boolean;
}) => {
  const [zoomImage, setZoomImage] = useState<{ url: string; alt: string } | null>(null);

  const handleImageClick = (
    option: NonUndefined<DataModel["question"]["document"]["options"]>[number]
  ) => {
    const currentOptions = answer?.answerOptions || [];
    const currentSelectedOptions = options.filter((opt) =>
      currentOptions.includes(opt.id)
    );

    let updatedOptions;
    if (currentOptions.includes(option.id)) {
      updatedOptions = currentSelectedOptions.filter(
        (opt) => opt.id !== option.id
      );
    } else {
      updatedOptions = [...currentSelectedOptions, option];
    }
    onAnswerChange(updatedOptions);
  };

  return (
    <>
      <div className="flex flex-wrap gap-2 mt-3">
        {options?.map((option, index) => {
          const isSelected = answer?.answerOptions?.includes(option.id);
          return (
            <div
              key={option.id}
              className={cn(
                "relative size-[100px] rounded-md overflow-hidden transition-all border border-border",
                isSelected && "outline-2 outline-primary outline-offset-2",
                isDisabled && "opacity-80 cursor-wait"
              )}
            >
              {/* Image - clickable to select */}
              {option.mediaUrl && (
                <button
                  type="button"
                  onClick={() => handleImageClick(option)}
                  disabled={isDisabled}
                  className={cn("w-full h-full", isDisabled && "cursor-wait")}
                >
                  <Image
                    src={option.mediaUrl}
                    alt={option.text || `Option ${String.fromCharCode(65 + index)}`}
                    width={100}
                    height={100}
                    fit="cover"
                    className="w-full h-full object-cover"
                  />
                </button>
              )}

              {/* Selection indicator */}
              <button
                type="button"
                onClick={() => handleImageClick(option)}
                disabled={isDisabled}
                className={cn(
                  "absolute top-1 left-1 z-10 h-5 w-5 rounded-sm border-2 flex items-center justify-center transition-colors shadow-sm",
                  isSelected
                    ? "bg-primary border-primary"
                    : "bg-background/80 border-muted-foreground/50",
                  isDisabled && "cursor-wait"
                )}
              >
                {isSelected && <CheckIcon className="h-3 w-3 text-primary-foreground" weight="bold" />}
              </button>

              {/* Zoom button */}
              {option.mediaUrl && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomImage({
                      url: option.mediaUrl!,
                      alt: option.text || `Option ${String.fromCharCode(65 + index)}`,
                    });
                  }}
                  className="absolute top-1 right-1 z-10 h-5 w-5 rounded-full bg-background/80 hover:bg-background flex items-center justify-center shadow-sm"
                >
                  <MagnifyingGlassPlusIcon className="h-3 w-3 text-muted-foreground" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Zoom Dialog */}
      <Dialog open={!!zoomImage} onOpenChange={() => setZoomImage(null)}>
        <DialogContent
          className="p-0 sm:p-0 bg-transparent border-none shadow-none max-w-[95vw]"
          onClick={() => setZoomImage(null)}
        >
          <DialogTitle className="sr-only">{zoomImage?.alt}</DialogTitle>
          {zoomImage && (
            <Image
              src={zoomImage.url}
              alt={zoomImage.alt}
              className="overflow-clip max-h-[95vh] w-full h-full max-w-[95vw] object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

/**
 * Image Choice Single Option Component
 * Renders a flex grid of image options with radio selection
 */
const ImageChoiceSingleOption = ({
  options,
  answer,
  onAnswerChange,
  isDisabled,
}: {
  options: DataModel["question"]["document"]["options"];
  answer?: DataModel["testAttemptAnswer"]["document"];
  onAnswerChange: (
    option: NonUndefined<DataModel["question"]["document"]["options"]>[number]
  ) => void;
  isDisabled?: boolean;
}) => {
  const [zoomImage, setZoomImage] = useState<{ url: string; alt: string } | null>(null);

  return (
    <>
      <div className="flex flex-wrap gap-2 mt-3">
        {options?.map((option, index) => {
          const isSelected = answer?.answerOptions?.[0] === option.id;
          return (
            <div
              key={option.id}
              className={cn(
                "relative size-[100px] rounded-md overflow-hidden transition-all border border-border",
                isSelected && "outline-2 outline-primary outline-offset-2",
                isDisabled && "opacity-80 cursor-wait"
              )}
            >
              {/* Image - clickable to select */}
              {option.mediaUrl && (
                <button
                  type="button"
                  onClick={() => onAnswerChange(option)}
                  disabled={isDisabled}
                  className={cn("w-full h-full", isDisabled && "cursor-wait")}
                >
                  <Image
                    src={option.mediaUrl}
                    alt={option.text || `Option ${String.fromCharCode(65 + index)}`}
                    width={100}
                    height={100}
                    fit="cover"
                    className="w-full h-full object-cover"
                  />
                </button>
              )}

              {/* Selection indicator (radio style) */}
              <button
                type="button"
                onClick={() => onAnswerChange(option)}
                disabled={isDisabled}
                className={cn(
                  "absolute top-1 left-1 z-10 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors shadow-sm",
                  isSelected
                    ? "border-primary bg-background"
                    : "bg-background/80 border-muted-foreground/50",
                  isDisabled && "cursor-wait"
                )}
              >
                {isSelected && <div className="h-2.5 w-2.5 rounded-full bg-primary" />}
              </button>

              {/* Zoom button */}
              {option.mediaUrl && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomImage({
                      url: option.mediaUrl!,
                      alt: option.text || `Option ${String.fromCharCode(65 + index)}`,
                    });
                  }}
                  className="absolute top-1 right-1 z-10 h-5 w-5 rounded-full bg-background/80 hover:bg-background flex items-center justify-center shadow-sm"
                >
                  <MagnifyingGlassPlusIcon className="h-3 w-3 text-muted-foreground" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Zoom Dialog */}
      <Dialog open={!!zoomImage} onOpenChange={() => setZoomImage(null)}>
        <DialogContent
          className="p-0 sm:p-0 bg-transparent border-none shadow-none max-w-[95vw]"
          onClick={() => setZoomImage(null)}
        >
          <DialogTitle className="sr-only">{zoomImage?.alt}</DialogTitle>
          {zoomImage && (
            <Image
              src={zoomImage.url}
              alt={zoomImage.alt}
              className="overflow-clip max-h-[95vh] w-full h-full max-w-[95vw] object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

/**
 * Audio Choice Multi Options Component
 * Renders audio options with checkboxes for multiple selection
 */
const AudioChoiceMultiOptions = ({
  options,
  answer,
  onAnswerChange,
  isDisabled,
}: {
  options: NonUndefined<DataModel["question"]["document"]["options"]>;
  answer?: DataModel["testAttemptAnswer"]["document"];
  onAnswerChange: (
    options: NonUndefined<DataModel["question"]["document"]["options"]>
  ) => void;
  isDisabled?: boolean;
}) => {
  const handleOptionClick = (
    option: NonUndefined<DataModel["question"]["document"]["options"]>[number]
  ) => {
    const currentOptions = answer?.answerOptions || [];
    const currentSelectedOptions = options.filter((opt) =>
      currentOptions.includes(opt.id)
    );

    let updatedOptions;
    if (currentOptions.includes(option.id)) {
      updatedOptions = currentSelectedOptions.filter(
        (opt) => opt.id !== option.id
      );
    } else {
      updatedOptions = [...currentSelectedOptions, option];
    }
    onAnswerChange(updatedOptions);
  };

  return (
    <div className="flex flex-col gap-3 mt-3">
      {options?.map((option, index) => {
        const isSelected = answer?.answerOptions?.includes(option.id);
        return (
          <div
            key={option.id}
            className={cn(
              "flex items-center gap-3 p-3 rounded-lg border transition-all",
              isSelected
                ? "border-primary bg-primary/5"
                : "border-border hover:border-muted-foreground/50",
              isDisabled && "opacity-80 cursor-wait"
            )}
          >
            {/* Selection checkbox */}
            <button
              type="button"
              onClick={() => handleOptionClick(option)}
              disabled={isDisabled}
              className={cn(
                "h-5 w-5 shrink-0 rounded-sm border-2 flex items-center justify-center transition-colors",
                isSelected
                  ? "bg-primary border-primary"
                  : "bg-background border-muted-foreground/50",
                isDisabled && "cursor-wait"
              )}
            >
              {isSelected && <CheckIcon className="h-3 w-3 text-primary-foreground" weight="bold" />}
            </button>

            {/* Audio player and label */}
            <div className="flex-1 flex flex-col gap-1 min-w-0">
              {option.text && (
                <span className="text-sm font-medium">
                  {option.text}
                </span>
              )}
              {!option.text && (
                <span className="text-sm text-muted-foreground">
                  Audio {String.fromCharCode(65 + index)}
                </span>
              )}
              {option.mediaUrl && (
                <AudioPlayer
                  src={option.mediaUrl}
                  className="max-w-full"
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Audio Choice Single Option Component
 * Renders audio options with radio selection
 */
const AudioChoiceSingleOption = ({
  options,
  answer,
  onAnswerChange,
  isDisabled,
}: {
  options: DataModel["question"]["document"]["options"];
  answer?: DataModel["testAttemptAnswer"]["document"];
  onAnswerChange: (
    option: NonUndefined<DataModel["question"]["document"]["options"]>[number]
  ) => void;
  isDisabled?: boolean;
}) => {
  return (
    <div className="flex flex-col gap-3 mt-3">
      {options?.map((option, index) => {
        const isSelected = answer?.answerOptions?.[0] === option.id;
        return (
          <div
            key={option.id}
            className={cn(
              "flex items-center gap-3 p-3 rounded-lg border transition-all",
              isSelected
                ? "border-primary bg-primary/5"
                : "border-border hover:border-muted-foreground/50",
              isDisabled && "opacity-80 cursor-wait"
            )}
          >
            {/* Selection radio */}
            <button
              type="button"
              onClick={() => onAnswerChange(option)}
              disabled={isDisabled}
              className={cn(
                "h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center transition-colors",
                isSelected
                  ? "border-primary bg-background"
                  : "bg-background border-muted-foreground/50",
                isDisabled && "cursor-wait"
              )}
            >
              {isSelected && <div className="h-2.5 w-2.5 rounded-full bg-primary" />}
            </button>

            {/* Audio player and label */}
            <div className="flex-1 flex flex-col gap-1 min-w-0">
              {option.text && (
                <span className="text-sm font-medium">
                  {option.text}
                </span>
              )}
              {!option.text && (
                <span className="text-sm text-muted-foreground">
                  Audio {String.fromCharCode(65 + index)}
                </span>
              )}
              {option.mediaUrl && (
                <AudioPlayer
                  src={option.mediaUrl}
                  className="max-w-full"
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Fill in the Blank Question Component
 * Displays question text with inline underline-style input fields for blanks
 * Answers are stored as JSON string in answerText field with format: {"blankId": "answer", ...}
 */
const FillInTheBlankQuestion = ({
  questionText,
  options,
  answer,
  questionId,
  testAttemptId,
  onSaveStateChange,
}: {
  questionText: string;
  options: NonUndefined<DataModel["question"]["document"]["options"]>;
  answer?: DataModel["testAttemptAnswer"]["document"];
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  onSaveStateChange?: (showSaved: boolean) => void;
}) => {
  // Parse stored answers from JSON string
  const parseStoredAnswers = useCallback((): Record<string, string> => {
    if (!answer?.answerText) return {};
    try {
      return JSON.parse(answer.answerText);
    } catch {
      return {};
    }
  }, [answer?.answerText]);

  const [localAnswers, setLocalAnswers] = useState<Record<string, string>>(parseStoredAnswers);
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Create option map for quick lookup
  const optionMap = useMemo(() => new Map(options.map((o) => [o.id, o])), [options]);

  // Mutation for saving - no success toast, only error toast
  const { mutate: saveAnswer, isPending: isSaving } = useMutation({
    mutationFn: useConvexMutation(api.participant.testAttemptAnswer.setAnswer),
    onSuccess: () => {
      // Show subtle saved indicator via callback
      onSaveStateChange?.(true);
      if (savedTimeoutRef.current) {
        clearTimeout(savedTimeoutRef.current);
      }
      savedTimeoutRef.current = setTimeout(() => onSaveStateChange?.(false), 1500);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Failed to save answer"));
    }
  });

  // Update local state if answer changes from outside
  useEffect(() => {
    setLocalAnswers(parseStoredAnswers());
  }, [parseStoredAnswers]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) {
        clearTimeout(savedTimeoutRef.current);
      }
    };
  }, []);

  const handleBlankChange = useCallback(
    (blankId: string, value: string) => {
      setLocalAnswers((prev) => ({
        ...prev,
        [blankId]: value,
      }));
    },
    []
  );

  // Check if there are unsaved changes
  const storedAnswers = parseStoredAnswers();
  const hasChanges = JSON.stringify(localAnswers) !== JSON.stringify(storedAnswers);

  // Save on blur
  const handleBlur = useCallback(() => {
    if (hasChanges) {
      saveAnswer({
        questionId,
        testAttemptId,
        answerText: JSON.stringify(localAnswers),
      });
    }
  }, [hasChanges, localAnswers, saveAnswer, questionId, testAttemptId]);

  // Manual save
  const handleSave = useCallback(() => {
    saveAnswer({
      questionId,
      testAttemptId,
      answerText: JSON.stringify(localAnswers),
    });
  }, [localAnswers, saveAnswer, questionId, testAttemptId]);

  // Parse question into text and blank parts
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
          // Minimum placeholder width based on expected answer
          const minPlaceholder = "_".repeat(Math.max(4, Math.min(option?.text.length || 8, 20)));
          // Use value or placeholder for width measurement
          const displayText = value || minPlaceholder;

          return (
            <span key={index} className="relative inline-block mx-0.5">
              {/* Hidden span to measure text width */}
              <span className="invisible text-sm font-bold px-1 whitespace-pre">{displayText}</span>
              {/* Actual input positioned on top */}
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

      {/* Small save button when there are unsaved changes */}
      {hasChanges && (
        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            variant="ghost"
            size="sm"
            className="h-6 text-xs px-2"
          >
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
};

/**
 * Audio Response Question Component
 * Records audio via MediaRecorder API, uploads to R2, saves URL as answer
 */
const AudioResponseAnswer = ({
  answer,
  questionId,
  testAttemptId,
  onSaveStateChange,
  maxDurationMs,
}: {
  answer?: DataModel["testAttemptAnswer"]["document"];
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  onSaveStateChange?: (showSaved: boolean) => void;
  maxDurationMs?: number;
}) => {
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { uploadAudio, isUploading } = useParticipantAudioUpload({
    testAttemptId,
    questionId,
  });

  const handleRecordingComplete = async (blob: Blob, durationMs: number) => {
    try {
      await uploadAudio(blob, durationMs);

      // Show saved indicator
      onSaveStateChange?.(true);
      if (savedTimeoutRef.current) {
        clearTimeout(savedTimeoutRef.current);
      }
      savedTimeoutRef.current = setTimeout(() => onSaveStateChange?.(false), 1500);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to save audio recording"));
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) {
        clearTimeout(savedTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="mt-2">
      <AudioRecorder
        onRecordingComplete={handleRecordingComplete}
        existingAudioUrl={answer?.answerMediaUrl}
        existingDurationMs={answer?.answerMediaMetadata?.durationMs}
        maxDurationMs={maxDurationMs}
        isUploading={isUploading}
      />
    </div>
  );
};

/**
 * Video Response Question Component
 * Records video via MediaRecorder API, uploads to R2, saves URL as answer
 */
const VideoResponseAnswer = ({
  answer,
  questionId,
  testAttemptId,
  onSaveStateChange,
  maxDurationMs,
}: {
  answer?: DataModel["testAttemptAnswer"]["document"];
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  onSaveStateChange?: (showSaved: boolean) => void;
  maxDurationMs?: number;
}) => {
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { uploadVideo, isUploading } = useParticipantVideoUpload({
    testAttemptId,
    questionId,
  });

  const handleRecordingComplete = async (blob: Blob, durationMs: number) => {
    try {
      await uploadVideo(blob, durationMs);

      // Show saved indicator
      onSaveStateChange?.(true);
      if (savedTimeoutRef.current) {
        clearTimeout(savedTimeoutRef.current);
      }
      savedTimeoutRef.current = setTimeout(() => onSaveStateChange?.(false), 1500);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to save video recording"));
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) {
        clearTimeout(savedTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="mt-2">
      <VideoRecorder
        onRecordingComplete={handleRecordingComplete}
        existingVideoUrl={answer?.answerMediaUrl}
        existingDurationMs={answer?.answerMediaMetadata?.durationMs}
        maxDurationMs={maxDurationMs}
        isUploading={isUploading}
      />
    </div>
  );
};

/**
 * File Upload Question Component
 * Allows file upload, stores URL as answer
 */
const FileUploadAnswer = ({
  answer,
  questionId,
  testAttemptId,
  onSaveStateChange,
}: {
  answer?: DataModel["testAttemptAnswer"]["document"];
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  onSaveStateChange?: (showSaved: boolean) => void;
}) => {
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { uploadFile, isUploading } = useParticipantFileUpload({
    testAttemptId,
    questionId,
  });

  // Get the file upload max size based on organization plan
  const maxSizeData = useQuery(api.participant.answerMedia.getFileUploadMaxSize, {
    testAttemptId,
  });
  const maxSize = maxSizeData?.maxFileSize;

  const handleFileUpload = async (file: File) => {
    try {
      await uploadFile(file);

      // Show saved indicator
      onSaveStateChange?.(true);
      if (savedTimeoutRef.current) {
        clearTimeout(savedTimeoutRef.current);
      }
      savedTimeoutRef.current = setTimeout(() => onSaveStateChange?.(false), 1500);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to upload file"));
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) {
        clearTimeout(savedTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="mt-2">
      <FileUploader
        onFileUpload={handleFileUpload}
        existingFileUrl={answer?.answerMediaUrl}
        existingFileMetadata={answer?.answerMediaMetadata ? {
          name: answer.answerMediaMetadata.name,
          size: answer.answerMediaMetadata.size,
          extension: answer.answerMediaMetadata.extension,
        } : undefined}
        isUploading={isUploading}
        maxSize={maxSize}
      />
    </div>
  );
};

// Default Likert scale labels
const DEFAULT_LIKERT_LABELS: Record<number, string[]> = {
  3: ["Disagree", "Neutral", "Agree"],
  4: ["Strongly Disagree", "Disagree", "Agree", "Strongly Agree"],
  5: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"],
  7: ["Strongly Disagree", "Disagree", "Somewhat Disagree", "Neutral", "Somewhat Agree", "Agree", "Strongly Agree"],
};

/**
 * Likert Scale Answer Component
 * Uses Button components with rounded pills
 */
const LikertScaleAnswer = ({
  answer,
  settings,
  isDisabled,
  onAnswerChange,
}: {
  answer?: DataModel["testAttemptAnswer"]["document"];
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  settings?: DataModel["question"]["document"]["settings"];
  isDisabled?: boolean;
  onAnswerChange: (value: string) => void;
}) => {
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
              onClick={() => onAnswerChange(value)}
              disabled={isDisabled}
            >
              {label}
            </Button>
          );
        })}
      </div>
    </div>
  );
};

export default SectionQuestionItem;
