import type { MediaType } from "@/components/shared/editor/editor.media-upload";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { DotsSixVerticalIcon } from "@phosphor-icons/react/dist/csr/DotsSixVertical";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { X as XIcon } from "@phosphor-icons/react/dist/csr/X";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { ImageIcon } from "@phosphor-icons/react/dist/csr/Image";
import { SpeakerSimpleHighIcon } from "@phosphor-icons/react/dist/csr/SpeakerSimpleHigh";
import { AudioPlayer } from "@/components/ui/audio-player";
import { useRef } from "react";
import { toast } from "sonner";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Separator } from "@/components/ui/separator";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Reorder, useDragControls } from "motion/react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cn, getErrorMessage } from "@/lib/utils";
import { nanoid } from "nanoid";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertTitle } from "@/components/ui/alert";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { TextShimmer } from "@/components/ui/text-shimmer";
import QuestionTypeSelection from "@/components/shared/question-type-selection";
import { getDefaultOptions } from "@/lib/get-default-options";
import { useNavigate, useSearch, useBlocker } from "@tanstack/react-router";
import LayoutTransition from "@/components/layout/layout-transition";
import { countBlanks } from "@/lib/fill-in-the-blank";
import {
  getQuestionEditorType,
  QuestionEditors,
} from "@/components/shared/question-editors";
import { useEditorMediaUpload } from "@/hooks/use-editor-media-upload";
import { ParticipantPreview } from "./participant-preview";

dayjs.extend(relativeTime);

const MAX_QUESTION_LENGTH = 3000;
const MIN_QUESTION_LENGTH = 10;

const EditQuestion = () => {
  const navigate = useNavigate();
  const { questionId, selectedSectionId, testId, bankId } = useSearch({
    from: "/(organizer)/app/questions/details",
  });
  const [questionTextLength, setQuestionTextLength] = useState(0);
  const { uploadMedia, isUploading } = useEditorMediaUpload();
  const updateQuestion = useMutation(
    api.organizer.question.update
  ).withOptimisticUpdate((localStore, args) => {
    const question = localStore.getQuery(api.organizer.question.getById, {
      id: args.id,
    });

    if (!question) return;

    localStore.setQuery(
      api.organizer.question.getById,
      {
        id: args.id,
      },
      {
        ...question,
        ...args.data,
      }
    );
  });

  const question = useQuery(api.organizer.question.getById, {
    id: questionId as Id<"question">,
  });

  // Get section data to check scoring mode (only for test questions, not question library)
  const section = useQuery(
    api.organizer.testSection.getById,
    question && !bankId
      ? { sectionId: question.referenceId as Id<"testSection"> }
      : "skip"
  );

  // Check if test is finished (only when editing a test question, not a question library question)
  const test = useQuery(
    api.organizer.test.getTestById,
    testId ? { testId: testId as Id<"test"> } : "skip"
  );
  const isTestFinished = !!test?.finishedAt;

  // Determine if point value should be shown based on section scoring mode
  const scoringMode = section?.scoringMode || "percentage";
  const showPointValue = scoringMode === "point-based" || bankId; // Always show for question library

  const isLoading = question === undefined;

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    clearErrors,
    formState: { isDirty, errors },
  } = useForm<DataModel["question"]["document"]>({
    reValidateMode: "onChange",
  });

  const { allowMultipleAnswers, options, question: watchedQuestionText, type: watchedType, settings: watchedSettings } = watch();
  const isOptionsType =
    watchedType === "multiple-choice" || watchedType === "yes-or-no";
  const isImageChoice = watchedType === "image-choice";
  const isAudioChoice = watchedType === "audio-choice";
  const isFillInTheBlank = watchedType === "fill-the-blank";

  // Validate options for multiple choice
  const validateOptions = () => {
    if (!isOptionsType || !options) return true;

    // Check if there are at least 2 options for multiple-choice questions
    if (options.length < 2) {
      return "At least 2 options are required";
    }

    // Check if at least one option is marked as correct
    const correctOptions = options.filter((option) => option.isCorrect);
    if (correctOptions.length === 0) {
      return "At least one option must be marked as correct";
    }

    // For multiple-choice with allowMultipleAnswers, not all options should be correct
    if (allowMultipleAnswers && correctOptions.length === options.length) {
      return "Not all options can be marked as correct in multiple-choice questions";
    }

    // Check if all options have text content
    const emptyOptions = options.filter(
      (option) => !option.text || option.text.trim() === ""
    );
    if (emptyOptions.length > 0) {
      return "All options must have text content";
    }

    // Check for duplicate option values
    const optionTexts = options.map((option) =>
      option.text?.trim().toLowerCase()
    );
    const uniqueOptionTexts = new Set(optionTexts.filter((text) => text)); // Filter out empty strings
    if (uniqueOptionTexts.size < optionTexts.filter((text) => text).length) {
      return "All options must have unique values";
    }

    return true;
  };

  // Validate options for image choice
  const validateImageOptions = () => {
    if (!isImageChoice || !options) return true;

    // Check if there are at least 2 options
    if (options.length < 2) {
      return "At least 2 options are required";
    }

    // Check if at least one option is marked as correct
    const correctOptions = options.filter((option) => option.isCorrect);
    if (correctOptions.length === 0) {
      return "At least one option must be marked as correct";
    }

    // For image-choice with allowMultipleAnswers, not all options should be correct
    if (allowMultipleAnswers && correctOptions.length === options.length) {
      return "Not all options can be marked as correct";
    }

    // Check if all options have images
    const optionsWithoutImages = options.filter(
      (option) => !option.mediaUrl
    );
    if (optionsWithoutImages.length > 0) {
      return "All options must have an image";
    }

    return true;
  };

  // Validate options for audio choice
  const validateAudioOptions = () => {
    if (!isAudioChoice || !options) return true;

    // Check if there are at least 2 options
    if (options.length < 2) {
      return "At least 2 options are required";
    }

    // Check if at least one option is marked as correct
    const correctOptions = options.filter((option) => option.isCorrect);
    if (correctOptions.length === 0) {
      return "At least one option must be marked as correct";
    }

    // For audio-choice with allowMultipleAnswers, not all options should be correct
    if (allowMultipleAnswers && correctOptions.length === options.length) {
      return "Not all options can be marked as correct";
    }

    // Check if all options have audio
    const optionsWithoutAudio = options.filter(
      (option) => !option.mediaUrl
    );
    if (optionsWithoutAudio.length > 0) {
      return "All options must have an audio file";
    }

    return true;
  };

  // Validate blanks for fill-the-blank questions
  const validateBlanks = () => {
    if (!isFillInTheBlank) return true;

    const blankCount = countBlanks(watchedQuestionText || "");

    // Check if there is at least 1 blank in question text
    if (blankCount === 0) {
      return "Add at least 1 blank to your question";
    }

    // Check if all blanks have correct answer text
    if (options) {
      const emptyBlanks = options.filter(
        (option) => !option.text || option.text.trim() === ""
      );
      if (emptyBlanks.length > 0) {
        return "All blanks must have a correct answer";
      }
    }

    return true;
  };

  // Warn user about unsaved changes when leaving the page
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Block navigation within the app when there are unsaved changes
  const [showNavigationWarning, setShowNavigationWarning] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<
    (() => void) | null
  >(null);

  // Regrade confirmation state
  const [showRegradeConfirmation, setShowRegradeConfirmation] = useState(false);
  const [affectedGradesCount, setAffectedGradesCount] = useState(0);
  const [pendingQuestionData, setPendingQuestionData] = useState<
    DataModel["question"]["document"] | null
  >(null);
  const [shouldNavigateAfterSave, setShouldNavigateAfterSave] = useState(false);

  // Reset form when question data changes
  // Skip reset if regrade dialog is showing or we have pending data
  // This prevents the form from resetting when Convex rolls back optimistic updates
  useEffect(() => {
    if (question && !showRegradeConfirmation && !pendingQuestionData) {
      reset(question);
    }
  }, [question, reset, showRegradeConfirmation, pendingQuestionData]);

  useBlocker({
    condition: isDirty || isUploading,
    blockerFn: () => {
      return new Promise((resolve) => {
        setPendingNavigation(() => resolve);
        setShowNavigationWarning(true);
      });
    },
  });

  const handleConfirmNavigation = () => {
    setShowNavigationWarning(false);
    if (pendingNavigation) {
      pendingNavigation();
      setPendingNavigation(null);
    }
  };

  const handleCancelNavigation = () => {
    setShowNavigationWarning(false);
    setPendingNavigation(null);
  };

  const handleConfirmRegrade = async () => {
    if (!pendingQuestionData) return;
    setShowRegradeConfirmation(false);
    const success = await onSubmit(pendingQuestionData, true);
    setPendingQuestionData(null);
    setAffectedGradesCount(0);

    // Navigate if "Save & Back" was clicked
    if (success && shouldNavigateAfterSave) {
      setShouldNavigateAfterSave(false);
      onBack();
    }
  };

  const handleCancelRegrade = () => {
    setShowRegradeConfirmation(false);
    setPendingQuestionData(null);
    setAffectedGradesCount(0);
    setShouldNavigateAfterSave(false);
  };

  const onSubmit = async (
    data: DataModel["question"]["document"],
    forceRegrade = false
  ): Promise<boolean> => {
    if (!question?._id) return false;

    // Validate options for multiple-choice and yes-or-no
    if (isOptionsType && data.options) {
      // Check if there are at least 2 options for multiple-choice questions
      if (data.options.length < 2) {
        alert("At least 2 options are required");
        return false;
      }

      // Check if at least one option is marked as correct
      const correctOptions = data.options.filter((option) => option.isCorrect);
      if (correctOptions.length === 0) {
        alert("At least one option must be marked as correct");
        return false;
      }

      // For multiple-choice with allowMultipleAnswers, not all options should be correct
      if (
        data.allowMultipleAnswers &&
        correctOptions.length === data.options.length
      ) {
        alert(
          "Not all options can be marked as correct in multiple-choice questions"
        );
        return false;
      }

      // Check if all options have text content
      const emptyOptions = data.options.filter(
        (option) => !option.text || option.text.trim() === ""
      );
      if (emptyOptions.length > 0) {
        alert("All options must have text content");
        return false;
      }

      // Check for duplicate option values
      const optionTexts = data.options.map((option) =>
        option.text?.trim().toLowerCase()
      );
      const uniqueOptionTexts = new Set(optionTexts.filter((text) => text)); // Filter out empty strings
      if (uniqueOptionTexts.size < optionTexts.filter((text) => text).length) {
        alert("All options must have unique values");
        return false;
      }
    }

    // Validate options for image-choice
    if (isImageChoice && data.options) {
      if (data.options.length < 2) {
        alert("At least 2 options are required");
        return false;
      }

      const correctOptions = data.options.filter((option) => option.isCorrect);
      if (correctOptions.length === 0) {
        alert("At least one option must be marked as correct");
        return false;
      }

      if (
        data.allowMultipleAnswers &&
        correctOptions.length === data.options.length
      ) {
        alert("Not all options can be marked as correct");
        return false;
      }

      // Check if all options have images
      const optionsWithoutImages = data.options.filter(
        (option) => !option.mediaUrl
      );
      if (optionsWithoutImages.length > 0) {
        alert("All options must have an image");
        return false;
      }
    }

    // Validate options for audio-choice
    if (isAudioChoice && data.options) {
      if (data.options.length < 2) {
        alert("At least 2 options are required");
        return false;
      }

      const correctOptions = data.options.filter((option) => option.isCorrect);
      if (correctOptions.length === 0) {
        alert("At least one option must be marked as correct");
        return false;
      }

      if (
        data.allowMultipleAnswers &&
        correctOptions.length === data.options.length
      ) {
        alert("Not all options can be marked as correct");
        return false;
      }

      // Check if all options have audio
      const optionsWithoutAudio = data.options.filter(
        (option) => !option.mediaUrl
      );
      if (optionsWithoutAudio.length > 0) {
        alert("All options must have an audio file");
        return false;
      }
    }

    try {
      await updateQuestion({
        id: question._id,
        data: {
          question: data.question,
          type: data.type,
          options: data.options,
          allowMultipleAnswers: data.allowMultipleAnswers,
          settings: data.settings,
        },
        forceRegrade,
      });
      return true; // Success!
    } catch (error: any) {
      // Check if this is a REGRADE_REQUIRED error
      // Convex errors come through as error.data when using ConvexError
      const errorData = error?.data;
      if (
        errorData?.message === "REGRADE_REQUIRED" ||
        error?.message?.includes("REGRADE_REQUIRED")
      ) {
        // Store the pending data and show confirmation dialog
        setPendingQuestionData(data);
        setAffectedGradesCount(
          errorData?.data?.affectedGradesCount ||
          errorData?.affectedGradesCount ||
          0
        );
        setShowRegradeConfirmation(true);
        return false; // Don't navigate, showing dialog
      }
      // Re-throw other errors
      throw error;
    }
  };

  const onBack = () => {
    if (testId) {
      navigate({
        to: "/app/tests/$testId/questions",
        // @ts-ignore
        search: { selectedSectionId: selectedSectionId },
        params: { testId },
        replace: true,
      });
    } else if (bankId) {
      navigate({
        to: "/app/questions/$id",
        params: { id: bankId },
        replace: true,
      });
    } else {
      // Check if there's browser history to go back to
      if (window.history.length > 1 && document.referrer) {
        window.history.back();
      } else {
        navigate({
          to: "/app/questions",
          replace: true,
        });
      }
    }
  };

  return (
    <LayoutTransition className="max-w-screen-lg mx-auto">
      {/* Finished test warning */}
      {isTestFinished && (
        <Alert className="mb-4">
          <WarningCircleIcon className="h-4 w-4" />
          <AlertTitle>
            This test has ended. Any changes to question options or correct
            answers will trigger a regrade confirmation to ensure fairness.
          </AlertTitle>
        </Alert>
      )}

      <div className="flex flex-row w-full justify-between items-center">
        <Button variant={"ghost"} size={"sm"} onClick={onBack}>
          <ArrowLeftIcon />
          Back
        </Button>
        <div className="flex flex-row gap-3">
          <Button
            disabled={!isDirty}
            variant={"outline"}
            onClick={() => {
              if (question) {
                reset(question);
              }
            }}
          >
            Reset
          </Button>
          {isDirty && ((testId && selectedSectionId) || bankId) ? (
            <Button
              disabled={!isDirty || isUploading}
              variant={isDirty ? "secondary" : "secondary"}
              onClick={handleSubmit(async (data) => {
                setShouldNavigateAfterSave(true);
                const success = await onSubmit(data);
                if (success) {
                  setShouldNavigateAfterSave(false);
                  onBack();
                }
                // If not success, shouldNavigateAfterSave stays true for the regrade dialog
              })}
            >
              {isUploading ? "Uploading..." : "Save & Back"}
            </Button>
          ) : null}
          <Button
            disabled={!isDirty || isUploading}
            variant={isDirty ? "default" : "secondary"}
            onClick={handleSubmit((data) => {
              onSubmit(data);
            })}
          >
            {isUploading ? "Uploading..." : "Save"}
          </Button>
        </div>
      </div>

      <div className="flex flex-row gap-2 justify-between items-center mt-8">
        <div className="flex flex-row gap-2 items-center mb-3">
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <QuestionTypeSelection
                value={field.value || undefined}
                readonly={isTestFinished}
                onValueChange={(value) => {
                  const previousType = field.value;
                  field.onChange(value);

                  // Try to preserve question text when switching types
                  const currentQuestionText = watchedQuestionText || "";

                  if (value === "fill-the-blank" && previousType !== "fill-the-blank") {
                    // Converting FROM HTML to plain text
                    // Strip HTML tags and keep the text content
                    const tempDiv = document.createElement("div");
                    tempDiv.innerHTML = currentQuestionText;
                    const plainText = tempDiv.textContent || tempDiv.innerText || "";

                    // Convert any ___ to blank markers with new IDs
                    const UNDERSCORE_PATTERN = /_{3,}/g;
                    const newOptions: Array<{ id: string; text: string; isCorrect: boolean }> = [];
                    const convertedText = plainText.trim().replace(UNDERSCORE_PATTERN, () => {
                      const id = nanoid(5);
                      newOptions.push({
                        id,
                        text: "",
                        isCorrect: true,
                      });
                      return `{{blank:${id}}}`;
                    });

                    setValue("question", convertedText);
                    setValue("options", newOptions);
                  } else if (value !== "fill-the-blank" && previousType === "fill-the-blank") {
                    // Converting FROM plain text (with blank markers) to HTML
                    // Remove blank markers and wrap in paragraph
                    const cleanText = currentQuestionText
                      .replace(/\{\{blank:[a-zA-Z0-9_-]+\}\}/g, "___")
                      .trim();
                    if (cleanText) {
                      setValue("question", `<p>${cleanText}</p>`);
                    }
                    // Reset options for the new type
                    const defaultOptions = getDefaultOptions(value);
                    setValue("options", defaultOptions);
                  } else {
                    // For other type changes, just reset options
                    const defaultOptions = getDefaultOptions(value);
                    if (defaultOptions) {
                      setValue("options", defaultOptions);
                    }
                  }

                  setValue("allowMultipleAnswers", false);
                  clearErrors();
                }}
              />
            )}
          />
          {showPointValue && (
            <>
              <Controller
                control={control}
                name="pointValue"
                rules={{
                  validate: (value) => {
                    // Make required for point-based mode
                    if (scoringMode === "point-based" && !value) {
                      return "Point value is required for point-based scoring";
                    }
                    if (
                      typeof value === "number" &&
                      (value == 0 || value > 100)
                    ) {
                      return "Point value must be between 0 and 100";
                    }
                    return true;
                  },
                }}
                render={({ field }) => (
                  <>
                    {typeof field.value === "number" ? (
                      <div className="flex flex-row gap-2 items-center relative">
                        <Label className="absolute left-2.5 text-xs text-muted-foreground/80 pt-0.5">
                          Point Value {scoringMode === "point-based" && "*"}
                        </Label>
                        <Input
                          type="number"
                          className={cn(
                            "w-28 pl-12 h-7",
                            errors.pointValue ? "border-destructive" : ""
                          )}
                          min={0}
                          max={100}
                          placeholder="0"
                          value={
                            field.value === 0 && !field.value ? "" : field.value
                          }
                          onChange={(e) => {
                            const value =
                              e.target.value === ""
                                ? 0
                                : Number(e.target.value);
                            field.onChange(value);
                          }}
                        />
                        <Button
                          variant={"ghost"}
                          size={"icon-xs"}
                          className="absolute right-1"
                          onClick={() => {
                            setValue("pointValue", undefined, {
                              shouldDirty: true,
                            });
                          }}
                        >
                          <XIcon className="size-3" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        onClick={() => {
                          field.onChange(5);
                        }}
                        variant={"secondary"}
                        className="hidden"
                      >
                        <PlusIcon />
                        Add Point
                      </Button>
                    )}
                  </>
                )}
              />
              {errors.pointValue && (
                <span className="text-xs text-destructive">
                  {errors.pointValue.message}
                </span>
              )}
            </>
          )}
        </div>
        {question ? (
          <Pagination referenceId={question?.referenceId as Id<"test">} />
        ) : (
          <TextShimmer>Loading...</TextShimmer>
        )}
      </div>

      <div className="pb-4">
        <QuestionEditorSection
          control={control}
          watchedType={watchedType}
          isFillInTheBlank={isFillInTheBlank}
          questionTextLength={questionTextLength}
          setQuestionTextLength={setQuestionTextLength}
          validateBlanks={validateBlanks}
          isDisabled={question === undefined}
          error={errors.question?.message}
          onMediaUpload={uploadMedia}
        />

        {/* Participant Preview - shows what participants will see */}
        {watchedType && (
          <ParticipantPreview
            questionType={watchedType}
            maxDurationSeconds={watchedSettings?.maxDurationSeconds}
            likertScalePoints={watchedSettings?.likertScalePoints}
            likertLabels={watchedSettings?.likertLabels}
            sliderMin={watchedSettings?.sliderMin}
            sliderMax={watchedSettings?.sliderMax}
            sliderStep={watchedSettings?.sliderStep}
            sliderMinLabel={watchedSettings?.sliderMinLabel}
            sliderMaxLabel={watchedSettings?.sliderMaxLabel}
            sliderShowValue={watchedSettings?.sliderShowValue}
            rankingOptions={options}
          />
        )}

        {/* Duration Settings for Audio/Video Response */}
        {(watchedType === "audio-response" || watchedType === "video-response") && !isLoading && (
          <div className="mt-6 p-4 rounded-lg border bg-muted/30">
            <div className="flex flex-col gap-3">
              <Label className="text-sm font-medium">
                Max Recording Duration
              </Label>
              <Controller
                control={control}
                name="settings"
                render={({ field }) => {
                  const currentDuration = field.value?.maxDurationSeconds ?? 600; // Default 10 min

                  const formatDuration = (seconds: number) => {
                    const minutes = Math.floor(seconds / 60);
                    const secs = seconds % 60;
                    if (minutes === 0) return `${secs} sec`;
                    if (secs === 0) return `${minutes} min`;
                    return `${minutes} min ${secs} sec`;
                  };

                  return (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[currentDuration]}
                          min={30}
                          max={600}
                          step={30}
                          className="flex-1"
                          onValueChange={(values) => {
                            setValue("settings", {
                              ...field.value,
                              maxDurationSeconds: values[0],
                            }, { shouldDirty: true });
                          }}
                        />
                        <span className="text-sm font-mono tabular-nums min-w-[80px] text-right">
                          {formatDuration(currentDuration)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Participants can record up to {formatDuration(currentDuration)} for this question.
                      </p>
                    </div>
                  );
                }}
              />
            </div>
          </div>
        )}

        {/* Likert Scale Settings */}
        {watchedType === "likert-scale" && !isLoading && (
          <Controller
            control={control}
            name="settings"
            render={({ field }) => (
              <LikertScaleSettings
                scalePoints={field.value?.likertScalePoints ?? 5}
                labels={field.value?.likertLabels}
                onScalePointsChange={(points) => {
                  setValue("settings", {
                    ...field.value,
                    likertScalePoints: points,
                    // Reset labels when scale points change
                    likertLabels: undefined,
                  }, { shouldDirty: true });
                }}
                onLabelsChange={(labels) => {
                  setValue("settings", {
                    ...field.value,
                    likertLabels: labels,
                  }, { shouldDirty: true });
                }}
              />
            )}
          />
        )}

        {/* Slider Scale Settings */}
        {watchedType === "slider-scale" && !isLoading && (
          <Controller
            control={control}
            name="settings"
            render={({ field }) => (
              <SliderScaleSettings
                min={field.value?.sliderMin ?? 0}
                max={field.value?.sliderMax ?? 10}
                step={field.value?.sliderStep ?? 1}
                minLabel={field.value?.sliderMinLabel}
                maxLabel={field.value?.sliderMaxLabel}
                showValue={field.value?.sliderShowValue ?? true}
                onMinChange={(value) => {
                  setValue("settings", {
                    ...field.value,
                    sliderMin: value,
                  }, { shouldDirty: true });
                }}
                onMaxChange={(value) => {
                  setValue("settings", {
                    ...field.value,
                    sliderMax: value,
                  }, { shouldDirty: true });
                }}
                onStepChange={(value) => {
                  setValue("settings", {
                    ...field.value,
                    sliderStep: value,
                  }, { shouldDirty: true });
                }}
                onMinLabelChange={(value) => {
                  setValue("settings", {
                    ...field.value,
                    sliderMinLabel: value || undefined,
                  }, { shouldDirty: true });
                }}
                onMaxLabelChange={(value) => {
                  setValue("settings", {
                    ...field.value,
                    sliderMaxLabel: value || undefined,
                  }, { shouldDirty: true });
                }}
                onShowValueChange={(value) => {
                  setValue("settings", {
                    ...field.value,
                    sliderShowValue: value,
                  }, { shouldDirty: true });
                }}
              />
            )}
          />
        )}

        {/* Ranking Settings */}
        {watchedType === "ranking" && !isLoading && (
          <Controller
            control={control}
            name="settings"
            render={({ field }) => (
              <RankingSettings
                scoringType={field.value?.rankingScoringType ?? "exact"}
                onScoringTypeChange={(type) => {
                  setValue("settings", {
                    ...field.value,
                    rankingScoringType: type,
                  }, { shouldDirty: true });
                }}
              />
            )}
          />
        )}

        {/* Ranking Options */}
        {watchedType === "ranking" && !isLoading && (
          <>
            <div className="mt-8 mb-6 flex flex-row items-center gap-2">
              <Label className="text-sm text-muted-foreground">
                Define Correct Order
              </Label>
              <Separator className="flex-1" />
            </div>
            <Controller
              control={control}
              name="options"
              render={({ field }) => (
                <RankingOptions
                  value={field.value || []}
                  onChange={(newOptions) => {
                    field.onChange(newOptions);
                  }}
                  isDisabled={false}
                />
              )}
            />
          </>
        )}

        {isOptionsType && !isLoading ? (
          <div className="mt-8 mb-6 flex flex-row items-center gap-2">
            <Label className="text-sm text-muted-foreground">
              Select Correct Answer
            </Label>
            <Separator className="flex-1" />
            {options && options?.length > 2 ? (
              <div className="flex flex-row items-center gap-2">
                <Label className="text-sm text-muted-foreground">
                  Multiple Correct Answers"
                </Label>
                <Switch
                  checked={allowMultipleAnswers === true}
                  onCheckedChange={(value) => {
                    if (
                      value === false &&
                      (options?.filter((option) => option.isCorrect).length ||
                        0) > 1
                    ) {
                      setValue(
                        "options",
                        options?.map((option) => ({
                          ...option,
                          isCorrect: false,
                        })),
                        { shouldDirty: true }
                      );
                    }
                    setValue("allowMultipleAnswers", value, {
                      shouldDirty: true,
                    });
                  }}
                />
              </div>
            ) : null}
          </div>
        ) : null}

        {isOptionsType && options ? (
          <Controller
            control={control}
            name="options"
            rules={{
              validate: validateOptions,
            }}
            render={({ field }) => (
              <>
                <Options
                  value={field.value || []}
                  onChange={(value) => {
                    field.onChange(value);
                  }}
                  type={watchedType}
                  allowMultipleAnswers={allowMultipleAnswers === true}
                  isDisabled={false}
                />
                {errors.options && (
                  <span className="text-xs text-destructive mt-2">
                    {errors.options.message}
                  </span>
                )}
              </>
            )}
          />
        ) : null}

        {/* Image Choice Options */}
        {isImageChoice && !isLoading ? (
          <div className="mt-8 mb-6 flex flex-row items-center gap-2">
            <Label className="text-sm text-muted-foreground">
              Select Correct Answer
            </Label>
            <Separator className="flex-1" />
            {options && options?.length > 2 ? (
              <div className="flex flex-row items-center gap-2">
                <Label className="text-sm text-muted-foreground">
                  Multiple Correct Answers
                </Label>
                <Switch
                  checked={allowMultipleAnswers === true}
                  onCheckedChange={(value) => {
                    if (
                      value === false &&
                      (options?.filter((option) => option.isCorrect).length ||
                        0) > 1
                    ) {
                      setValue(
                        "options",
                        options?.map((option) => ({
                          ...option,
                          isCorrect: false,
                        })),
                        { shouldDirty: true }
                      );
                    }
                    setValue("allowMultipleAnswers", value, {
                      shouldDirty: true,
                    });
                  }}
                />
              </div>
            ) : null}
          </div>
        ) : null}

        {isImageChoice && options ? (
          <Controller
            control={control}
            name="options"
            rules={{
              validate: validateImageOptions,
            }}
            render={({ field }) => (
              <>
                <ImageOptions
                  value={field.value || []}
                  onChange={(newOptions) => {
                    field.onChange(newOptions);
                  }}
                  allowMultipleAnswers={allowMultipleAnswers === true}
                  isDisabled={false}
                  onImageUpload={uploadMedia}
                  onAutoSave={async (newOptions) => {
                    // Auto-save after image upload
                    if (!question?._id) return;
                    try {
                      await updateQuestion({
                        id: question._id,
                        data: {
                          question: watchedQuestionText || "",
                          type: watchedType,
                          options: newOptions,
                          allowMultipleAnswers: allowMultipleAnswers || false,
                        },
                      });
                      // Reset form to mark as not dirty
                      reset({
                        ...question,
                        options: newOptions,
                      });
                    } catch (error: unknown) {
                      // Check if this is a REGRADE_REQUIRED error
                      const errorData = (error as { data?: { code?: string; affectedGradesCount?: number } })?.data;
                      if (errorData?.code === "REGRADE_REQUIRED") {
                        // Store pending data and show confirmation dialog
                        setPendingQuestionData({
                          ...question,
                          question: watchedQuestionText || "",
                          type: watchedType,
                          options: newOptions,
                          allowMultipleAnswers: allowMultipleAnswers || false,
                        } as DataModel["question"]["document"]);
                        setAffectedGradesCount(errorData?.affectedGradesCount || 0);
                        setShowRegradeConfirmation(true);
                      } else {
                        // Other errors - show toast
                        toast.error(getErrorMessage(error, "Failed to save image"));
                      }
                    }
                  }}
                />
                {errors.options && (
                  <span className="text-xs text-destructive mt-2">
                    {errors.options.message}
                  </span>
                )}
              </>
            )}
          />
        ) : null}

        {/* Audio Choice Options */}
        {isAudioChoice && !isLoading ? (
          <div className="mt-8 mb-6 flex flex-row items-center gap-2">
            <Label className="text-sm text-muted-foreground">
              Select Correct Answer
            </Label>
            <Separator className="flex-1" />
            {options && options?.length > 2 ? (
              <div className="flex flex-row items-center gap-2">
                <Label className="text-sm text-muted-foreground">
                  Multiple Correct Answers
                </Label>
                <Switch
                  checked={allowMultipleAnswers === true}
                  onCheckedChange={(value) => {
                    if (
                      value === false &&
                      (options?.filter((option) => option.isCorrect).length ||
                        0) > 1
                    ) {
                      setValue(
                        "options",
                        options?.map((option) => ({
                          ...option,
                          isCorrect: false,
                        })),
                        { shouldDirty: true }
                      );
                    }
                    setValue("allowMultipleAnswers", value, {
                      shouldDirty: true,
                    });
                  }}
                />
              </div>
            ) : null}
          </div>
        ) : null}

        {isAudioChoice && options ? (
          <Controller
            control={control}
            name="options"
            rules={{
              validate: validateAudioOptions,
            }}
            render={({ field }) => (
              <>
                <AudioOptions
                  value={field.value || []}
                  onChange={(newOptions) => {
                    field.onChange(newOptions);
                  }}
                  allowMultipleAnswers={allowMultipleAnswers === true}
                  isDisabled={false}
                  onAudioUpload={uploadMedia}
                  onAutoSave={async (newOptions) => {
                    // Auto-save after audio upload
                    if (!question?._id) return;
                    try {
                      await updateQuestion({
                        id: question._id,
                        data: {
                          question: watchedQuestionText || "",
                          type: watchedType,
                          options: newOptions,
                          allowMultipleAnswers: allowMultipleAnswers || false,
                        },
                      });
                      // Reset form to mark as not dirty
                      reset({
                        ...question,
                        options: newOptions,
                      });
                    } catch (error: unknown) {
                      // Check if this is a REGRADE_REQUIRED error
                      const errorData = (error as { data?: { code?: string; affectedGradesCount?: number } })?.data;
                      if (errorData?.code === "REGRADE_REQUIRED") {
                        // Store pending data and show confirmation dialog
                        setPendingQuestionData({
                          ...question,
                          question: watchedQuestionText || "",
                          type: watchedType,
                          options: newOptions,
                          allowMultipleAnswers: allowMultipleAnswers || false,
                        } as DataModel["question"]["document"]);
                        setAffectedGradesCount(errorData?.affectedGradesCount || 0);
                        setShowRegradeConfirmation(true);
                      } else {
                        // Other errors - show toast
                        toast.error(getErrorMessage(error, "Failed to save audio"));
                      }
                    }
                  }}
                />
                {errors.options && (
                  <span className="text-xs text-destructive mt-2">
                    {errors.options.message}
                  </span>
                )}
              </>
            )}
          />
        ) : null}

      </div>

      {/* Unsaved changes warning dialog */}
      <AlertDialog
        open={showNavigationWarning}
        onOpenChange={setShowNavigationWarning}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsaved Changes</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes. Are you sure you want to leave? Your
              changes will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelNavigation}>
              Stay on Page
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmNavigation}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Leave Without Saving
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Regrade confirmation dialog */}
      <AlertDialog
        open={showRegradeConfirmation}
        onOpenChange={setShowRegradeConfirmation}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Regrade Existing Answers?</AlertDialogTitle>
            <AlertDialogDescription>
              This question has already been answered by participants and
              graded. Changing the correct answer or options will affect{" "}
              <strong>
                {affectedGradesCount} existing grade
                {affectedGradesCount !== 1 ? "s" : ""}
              </strong>
              .
              <br />
              <br />
              Would you like to automatically regrade all affected answers based
              on the new correct answer?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelRegrade}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmRegrade}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Regrade All Answers
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </LayoutTransition>
  );
};

const MAX_QUESTION_LENGTH_DISPLAY = 3000;

/**
 * Question Editor Section
 * Renders the appropriate editor based on question type.
 * Lazy loads the editor component to avoid loading unused editors.
 */
const QuestionEditorSection = ({
  control,
  watchedType,
  isFillInTheBlank,
  questionTextLength,
  setQuestionTextLength,
  validateBlanks,
  isDisabled,
  error,
  onMediaUpload,
}: {
  control: ReturnType<typeof useForm<DataModel["question"]["document"]>>["control"];
  watchedType: DataModel["question"]["document"]["type"] | undefined;
  isFillInTheBlank: boolean;
  questionTextLength: number;
  setQuestionTextLength: (length: number) => void;
  validateBlanks: () => true | string;
  isDisabled: boolean;
  error?: string;
  onMediaUpload: (file: File, mediaType: MediaType) => Promise<string>;
}) => {
  // Determine the editor type based on question type
  const editorType = watchedType ? getQuestionEditorType(watchedType) : null;

  // Show loading skeleton until question type is known
  if (!editorType) {
    return (
      <div className="rounded-xl border-2 border-dashed border-border p-4 min-h-[120px] flex items-center justify-center">
        <TextShimmer>Loading...</TextShimmer>
      </div>
    );
  }

  // Get the lazy-loaded editor component
  const EditorComponent = editorType ? QuestionEditors[editorType] : null;

  if (!EditorComponent) {
    return (
      <div className="rounded-xl border-2 border-dashed border-border p-4 min-h-[120px] flex items-center justify-center">
        <TextShimmer>Loading...</TextShimmer>
      </div>
    );
  }

  return (
    <Controller
      control={control}
      name="question"
      rules={{
        validate: () => {
          if (isFillInTheBlank) {
            return validateBlanks();
          }
          if (questionTextLength < MIN_QUESTION_LENGTH) {
            return `Question text must be at least ${MIN_QUESTION_LENGTH} characters`;
          }
          if (questionTextLength > MAX_QUESTION_LENGTH) {
            return `Question text must be less than ${MAX_QUESTION_LENGTH} characters`;
          }
          return true;
        },
      }}
      render={({ field: questionField }) => (
        <Controller
          control={control}
          name="options"
          render={({ field: optionsField }) => (
            <div className="relative">
              <Suspense
                fallback={
                  <div className="rounded-xl border-2 border-dashed border-border p-4 min-h-[120px] flex items-center justify-center">
                    <TextShimmer>Loading editor...</TextShimmer>
                  </div>
                }
              >
                <EditorComponent
                  value={questionField.value || ""}
                  onChange={questionField.onChange}
                  options={optionsField.value || []}
                  onOptionsChange={optionsField.onChange}
                  onContentLengthChange={setQuestionTextLength}
                  disabled={isDisabled}
                  onMediaUpload={onMediaUpload}
                />
              </Suspense>
              {/* Character count for non-fill-in-the-blank types */}
              {!isFillInTheBlank && (
                <p className="absolute bottom-3 right-3 text-xs text-muted-foreground">
                  {questionTextLength} / {MAX_QUESTION_LENGTH_DISPLAY}
                </p>
              )}
              {error && (
                <span className="text-xs text-destructive mt-2 block">
                  {error}
                </span>
              )}
            </div>
          )}
        />
      )}
    />
  );
};

const Options = ({
  value,
  onChange,
  allowMultipleAnswers,
  type,
  isDisabled = false,
}: {
  value: DataModel["question"]["document"]["options"];
  onChange: (options: DataModel["question"]["document"]["options"]) => void;
  allowMultipleAnswers: boolean;
  type?: DataModel["question"]["document"]["type"];
  isDisabled?: boolean;
}) => {
  const onChangeOption = (
    option: NonNullable<DataModel["question"]["document"]["options"]>[number]
  ) => {
    if (!value) return;
    onChange(value.map((item) => (item.id === option.id ? option : item)));
  };

  // Calculate validation states
  const correctOptionsCount =
    value?.filter((option) => option.isCorrect)?.length || 0;
  const hasNoCorrectOption = correctOptionsCount === 0;
  const allOptionsCorrect =
    value && value.length > 0 && correctOptionsCount === value.length;
  const hasEmptyOptions = value?.some(
    (option) => !option.text || option.text.trim() === ""
  );
  const hasTooFewOptions = value && value.length < 2;

  // Check for duplicate options
  const hasDuplicateOptions = (() => {
    if (!value) return false;
    const optionTexts = value
      .map((option) => option.text?.trim().toLowerCase())
      .filter((text) => text);
    const uniqueOptionTexts = new Set(optionTexts);
    return uniqueOptionTexts.size < optionTexts.length;
  })();

  const maxOptions =
    type === "multiple-choice" ? 5 : type === "yes-or-no" ? 2 : 0;

  if (!value) return null;

  return (
    <LayoutTransition className="flex flex-col gap-2">
      <Reorder.Group
        className="flex flex-col gap-2 mt-2 text-sm"
        onReorder={(newOrder) => {
          onChange(newOrder);
        }}
        values={value}
      >
        {value.map((option, i) => {
          // Check if this option is a duplicate
          const isDuplicate = !!(
            option.text &&
            option.text.trim() !== "" &&
            value.some(
              (o) =>
                o.id !== option.id &&
                o.text &&
                o.text.trim().toLowerCase() === option.text.trim().toLowerCase()
            )
          );

          return (
            <OptionItem
              option={option}
              index={i}
              onChange={(option) => {
                if (isDisabled) return;
                onChangeOption(option);
              }}
              onClickCorrect={() => {
                if (isDisabled) return;
                if (!allowMultipleAnswers) {
                  onChange(
                    value.map((item) => ({
                      ...item,
                      isCorrect:
                        item.id === option.id ? !option.isCorrect : false,
                    }))
                  );
                } else {
                  // For multiple-choice, toggle the current option's correctness without affecting others
                  onChange(
                    value.map((item) =>
                      item.id === option.id
                        ? { ...item, isCorrect: !item.isCorrect }
                        : item
                    )
                  );
                }
              }}
              key={option.id}
              onDelete={() => {
                if (isDisabled) return;
                onChange(value.filter((item) => item.id !== option.id));
              }}
              isDuplicate={isDuplicate}
              isDisabled={isDisabled}
            />
          );
        })}
      </Reorder.Group>

      {/* Add Option Button */}
      {!isDisabled && value && value.length < maxOptions && (
        <div className="mt-4 mx-auto">
          <Button
            variant="outline"
            className="w-max border-dashed"
            onClick={() => {
              // Determine max options based on question type

              // Only add if we haven't reached the maximum
              if (value.length < maxOptions) {
                const newOption = {
                  id: nanoid(5),
                  text: "",
                  isCorrect: false,
                };
                onChange([...value, newOption]);
              }
            }}
          >
            Add Option
          </Button>
        </div>
      )}

      {/* Validation warnings */}
      {hasNoCorrectOption && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md mb-2">
          At least one option must be marked as correct
        </div>
      )}
      {allowMultipleAnswers && allOptionsCorrect && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md mb-2">
          Not all options should be marked as correct in multiple-choice
          questions
        </div>
      )}
      {hasEmptyOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md mb-2">
          All options must have text content
        </div>
      )}
      {hasTooFewOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md mb-2">
          At least two options are required
        </div>
      )}
      {hasDuplicateOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md mb-2">
          All options must have unique values
        </div>
      )}
    </LayoutTransition>
  );
};

const OptionItem = ({
  option,
  index,
  onChange,
  onClickCorrect,
  onDelete,
  isDuplicate,
  isDisabled = false,
}: {
  option: NonNullable<DataModel["question"]["document"]["options"]>[number];
  index: number;
  onChange: (
    options: NonNullable<DataModel["question"]["document"]["options"]>[number]
  ) => void;
  onClickCorrect?: () => void;
  onDelete: () => void;
  isDuplicate?: boolean;
  isDisabled?: boolean;
}) => {
  const control = useDragControls();
  const isEmptyOption = !option.text || option.text.trim() === "";

  return (
    <Reorder.Item
      value={option}
      className="flex flex-row items-center gap-1"
      dragListener={false}
      dragControls={control}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size={"icon"}
            className="select-none mr-2"
            variant={option.isCorrect ? "success" : "secondary"}
            onClick={onClickCorrect}
            disabled={isDisabled}
          >
            {option.isCorrect ? (
              <CheckIcon weight="bold" />
            ) : (
              String.fromCharCode(65 + index)
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {option.isCorrect
            ? "This is the correct answer"
            : "Click to mark as correct answer"}
        </TooltipContent>
      </Tooltip>
      <div className="flex-1 flex flex-row items-center">
        <Input
          placeholder={`Option ${index + 1}`}
          className={cn(
            "h-9",
            isEmptyOption ? "border-destructive" : "",
            isDuplicate ? "border-amber-500 bg-warning" : ""
          )}
          value={option.text}
          onChange={(e) => {
            if (isDisabled) return;
            onChange({ ...option, text: e.target.value });
          }}
          disabled={isDisabled}
        />
      </div>
      {!isDisabled && (
        <div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onPointerDown={(e) => control.start(e)}
                variant={"ghost"}
                size={"icon"}
              >
                <DotsSixVerticalIcon className="text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Drag to reorder options</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant={"ghost"} size={"icon"} onClick={onDelete}>
                <TrashIcon className="text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete option</TooltipContent>
          </Tooltip>
        </div>
      )}
    </Reorder.Item>
  );
};

/**
 * Image Options Component
 * Renders a grid of image options for image-choice questions.
 */
const ImageOptions = ({
  value,
  onChange,
  allowMultipleAnswers,
  isDisabled = false,
  onImageUpload,
  onAutoSave,
}: {
  value: DataModel["question"]["document"]["options"];
  onChange: (options: DataModel["question"]["document"]["options"]) => void;
  allowMultipleAnswers: boolean;
  isDisabled?: boolean;
  onImageUpload: (file: File, mediaType: MediaType) => Promise<string>;
  onAutoSave?: (options: NonNullable<DataModel["question"]["document"]["options"]>) => Promise<void>;
}) => {
  // Track if any upload is in progress
  const [isUploading, setIsUploading] = useState(false);

  // Use refs to always have access to the latest values in async callbacks
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const valueRef = useRef(value);
  valueRef.current = value;

  const onAutoSaveRef = useRef(onAutoSave);
  onAutoSaveRef.current = onAutoSave;

  const onChangeOption = useCallback((
    optionId: string,
    updates: Partial<NonNullable<DataModel["question"]["document"]["options"]>[number]>
  ) => {
    const currentValue = valueRef.current;
    if (!currentValue) return;
    onChangeRef.current(currentValue.map((item) => (item.id === optionId ? { ...item, ...updates } : item)));
  }, []);

  // Calculate validation states
  const correctOptionsCount =
    value?.filter((option) => option.isCorrect)?.length || 0;
  const hasNoCorrectOption = correctOptionsCount === 0;
  const allOptionsCorrect =
    value && value.length > 0 && correctOptionsCount === value.length;
  const optionsWithoutImages = value?.filter((option) => !option.mediaUrl);
  const hasTooFewOptions = value && value.length < 2;

  const maxOptions = 5;

  if (!value) return null;

  return (
    <LayoutTransition className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        {value.map((option, i) => (
          <ImageOptionItem
            key={option.id}
            option={option}
            index={i}
            onChange={(updates) => {
              if (isDisabled) return;
              onChangeOption(option.id, updates);
            }}
            onClickCorrect={() => {
              if (isDisabled) return;
              if (!allowMultipleAnswers) {
                // For single answer, clear all and set this one
                onChange(
                  value.map((item) => ({
                    ...item,
                    isCorrect: item.id === option.id ? !option.isCorrect : false,
                  }))
                );
              } else {
                onChangeOption(option.id, { isCorrect: !option.isCorrect });
              }
            }}
            onDelete={() => {
              if (isDisabled) return;
              onChange(value.filter((item) => item.id !== option.id));
            }}
            isDisabled={isDisabled || isUploading}
            isUploading={isUploading}
            onImageUpload={async (file) => {
              setIsUploading(true);
              try {
                const url = await onImageUpload(file, "image");

                // Get latest value and create updated options
                const currentValue = valueRef.current;
                if (!currentValue) return;

                const newOptions = currentValue.map((item) =>
                  item.id === option.id
                    ? { ...item, mediaUrl: url, mediaType: "image" }
                    : item
                );

                // Update form state
                onChangeRef.current(newOptions);

                // Auto-save to database
                if (onAutoSaveRef.current) {
                  await onAutoSaveRef.current(newOptions);
                }
              } catch (error) {
                toast.error(getErrorMessage(error, "Failed to upload image"));
              } finally {
                setIsUploading(false);
              }
            }}
          />
        ))}
      </div>

      {/* Add Option Button */}
      {!isDisabled && value && value.length < maxOptions && (
        <div className="mx-auto">
          <Button
            variant="outline"
            className="w-max border-dashed"
            onClick={() => {
              if (value.length < maxOptions) {
                const newOption = {
                  id: nanoid(5),
                  text: "",
                  isCorrect: false,
                  mediaUrl: undefined,
                  mediaType: undefined,
                };
                onChange([...value, newOption]);
              }
            }}
          >
            <PlusIcon className="mr-2" />
            Add Option
          </Button>
        </div>
      )}

      {/* Validation warnings */}
      {hasNoCorrectOption && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          At least one option must be marked as correct
        </div>
      )}
      {allowMultipleAnswers && allOptionsCorrect && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          Not all options should be marked as correct
        </div>
      )}
      {optionsWithoutImages && optionsWithoutImages.length > 0 && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          All options must have an image
        </div>
      )}
      {hasTooFewOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          At least two options are required
        </div>
      )}
    </LayoutTransition>
  );
};

/**
 * Image Option Item Component
 * Renders a single image option with upload capability.
 */
const ImageOptionItem = ({
  option,
  index,
  onChange,
  onClickCorrect,
  onDelete,
  isDisabled = false,
  isUploading = false,
  onImageUpload,
}: {
  option: NonNullable<DataModel["question"]["document"]["options"]>[number];
  index: number;
  onChange: (
    updates: Partial<NonNullable<DataModel["question"]["document"]["options"]>[number]>
  ) => void;
  onClickCorrect?: () => void;
  onDelete: () => void;
  isDisabled?: boolean;
  isUploading?: boolean;
  onImageUpload: (file: File) => Promise<void>;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be less than 10MB");
      return;
    }

    await onImageUpload(file);
    e.target.value = "";
  };

  const hasImage = !!option.mediaUrl;

  return (
    <div
      className={cn(
        "flex flex-col rounded-lg border-2 p-3 transition-colors",
        option.isCorrect
          ? "border-success bg-success/5"
          : "border-border hover:border-muted-foreground/50",
        !hasImage && "border-dashed border-destructive/50"
      )}
    >
      {/* Image upload area */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelect}
        disabled={isDisabled || isUploading}
      />

      <div
        className={cn(
          "relative aspect-[4/3] w-full rounded-md overflow-hidden bg-muted/30",
          !isDisabled && "cursor-pointer hover:bg-muted/50",
          isUploading && "opacity-50"
        )}
        onClick={() => {
          if (!isDisabled && !isUploading) {
            fileInputRef.current?.click();
          }
        }}
      >
        {hasImage ? (
          <Image
            src={option.mediaUrl!}
            alt={option.text || `Option ${index + 1}`}
            width={300}
            height={225}
            fit="contain"
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            {isUploading ? (
              <CircleNotchIcon className="h-8 w-8 animate-spin" />
            ) : (
              <>
                <ImageIcon className="h-8 w-8 mb-2" />
                <span className="text-sm">Click to upload</span>
              </>
            )}
          </div>
        )}

        {/* Replace image overlay */}
        {hasImage && !isDisabled && !isUploading && (
          <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-white text-sm font-medium">Replace image</span>
          </div>
        )}
      </div>

      {/* Bottom row: Correct button, Caption input, Delete button */}
      <div className="flex items-center gap-2 mt-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              className="h-8 w-8 shrink-0"
              variant={option.isCorrect ? "success" : "secondary"}
              onClick={onClickCorrect}
              disabled={isDisabled}
            >
              {option.isCorrect ? (
                <CheckIcon weight="bold" className="h-4 w-4" />
              ) : (
                <span className="text-xs font-medium">
                  {String.fromCharCode(65 + index)}
                </span>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {option.isCorrect
              ? "This is the correct answer"
              : "Click to mark as correct answer"}
          </TooltipContent>
        </Tooltip>

        <Input
          placeholder="Caption (optional)"
          className="h-8 text-sm flex-1"
          value={option.text}
          onChange={(e) => {
            if (isDisabled) return;
            onChange({ text: e.target.value });
          }}
          disabled={isDisabled}
        />

        {!isDisabled && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                className="h-8 w-8 shrink-0"
                variant="ghost"
                onClick={onDelete}
              >
                <TrashIcon className="h-4 w-4 text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete option</TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  );
};

/**
 * Audio Options Component
 * Renders a list of audio options for audio-choice questions.
 */
const AudioOptions = ({
  value,
  onChange,
  allowMultipleAnswers,
  isDisabled = false,
  onAudioUpload,
  onAutoSave,
}: {
  value: DataModel["question"]["document"]["options"];
  onChange: (options: DataModel["question"]["document"]["options"]) => void;
  allowMultipleAnswers: boolean;
  isDisabled?: boolean;
  onAudioUpload: (file: File, mediaType: MediaType) => Promise<string>;
  onAutoSave?: (options: NonNullable<DataModel["question"]["document"]["options"]>) => Promise<void>;
}) => {
  // Track if any upload is in progress
  const [isUploading, setIsUploading] = useState(false);

  // Use refs to always have access to the latest values in async callbacks
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const valueRef = useRef(value);
  valueRef.current = value;

  const onAutoSaveRef = useRef(onAutoSave);
  onAutoSaveRef.current = onAutoSave;

  const onChangeOption = useCallback((
    optionId: string,
    updates: Partial<NonNullable<DataModel["question"]["document"]["options"]>[number]>
  ) => {
    const currentValue = valueRef.current;
    if (!currentValue) return;
    onChangeRef.current(currentValue.map((item) => (item.id === optionId ? { ...item, ...updates } : item)));
  }, []);

  // Calculate validation states
  const correctOptionsCount =
    value?.filter((option) => option.isCorrect)?.length || 0;
  const hasNoCorrectOption = correctOptionsCount === 0;
  const allOptionsCorrect =
    value && value.length > 0 && correctOptionsCount === value.length;
  const optionsWithoutAudio = value?.filter((option) => !option.mediaUrl);
  const hasTooFewOptions = value && value.length < 2;

  const maxOptions = 5;

  if (!value) return null;

  return (
    <LayoutTransition className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        {value.map((option, i) => (
          <AudioOptionItem
            key={option.id}
            option={option}
            index={i}
            onChange={(updates) => {
              if (isDisabled) return;
              onChangeOption(option.id, updates);
            }}
            onClickCorrect={() => {
              if (isDisabled) return;
              if (!allowMultipleAnswers) {
                // For single answer, clear all and set this one
                onChange(
                  value.map((item) => ({
                    ...item,
                    isCorrect: item.id === option.id ? !option.isCorrect : false,
                  }))
                );
              } else {
                onChangeOption(option.id, { isCorrect: !option.isCorrect });
              }
            }}
            onDelete={() => {
              if (isDisabled) return;
              onChange(value.filter((item) => item.id !== option.id));
            }}
            isDisabled={isDisabled || isUploading}
            isUploading={isUploading}
            onAudioUpload={async (file) => {
              setIsUploading(true);
              try {
                const url = await onAudioUpload(file, "audio");

                // Get latest value and create updated options
                const currentValue = valueRef.current;
                if (!currentValue) return;

                const newOptions = currentValue.map((item) =>
                  item.id === option.id
                    ? { ...item, mediaUrl: url, mediaType: "audio" }
                    : item
                );

                // Update form state
                onChangeRef.current(newOptions);

                // Auto-save to database
                if (onAutoSaveRef.current) {
                  await onAutoSaveRef.current(newOptions);
                }
              } catch (error) {
                toast.error(getErrorMessage(error, "Failed to upload audio"));
              } finally {
                setIsUploading(false);
              }
            }}
          />
        ))}
      </div>

      {/* Add Option Button */}
      {!isDisabled && value && value.length < maxOptions && (
        <div className="mx-auto">
          <Button
            variant="outline"
            className="w-max border-dashed"
            onClick={() => {
              if (value.length < maxOptions) {
                const newOption = {
                  id: nanoid(5),
                  text: "",
                  isCorrect: false,
                  mediaUrl: undefined,
                  mediaType: undefined,
                };
                onChange([...value, newOption]);
              }
            }}
          >
            <PlusIcon className="mr-2" />
            Add Option
          </Button>
        </div>
      )}

      {/* Validation warnings */}
      {hasNoCorrectOption && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          At least one option must be marked as correct
        </div>
      )}
      {allowMultipleAnswers && allOptionsCorrect && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          Not all options should be marked as correct
        </div>
      )}
      {optionsWithoutAudio && optionsWithoutAudio.length > 0 && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          All options must have an audio file
        </div>
      )}
      {hasTooFewOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          At least two options are required
        </div>
      )}
    </LayoutTransition>
  );
};

/**
 * Audio Option Item Component
 * Renders a single audio option with upload capability.
 */
const AudioOptionItem = ({
  option,
  index,
  onChange,
  onClickCorrect,
  onDelete,
  isDisabled = false,
  isUploading = false,
  onAudioUpload,
}: {
  option: NonNullable<DataModel["question"]["document"]["options"]>[number];
  index: number;
  onChange: (
    updates: Partial<NonNullable<DataModel["question"]["document"]["options"]>[number]>
  ) => void;
  onClickCorrect?: () => void;
  onDelete: () => void;
  isDisabled?: boolean;
  isUploading?: boolean;
  onAudioUpload: (file: File) => Promise<void>;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("audio/")) {
      toast.error("Please select an audio file");
      return;
    }

    // Validate file size (50MB)
    if (file.size > 50 * 1024 * 1024) {
      toast.error("Audio file must be less than 50MB");
      return;
    }

    await onAudioUpload(file);
    e.target.value = "";
  };

  const hasAudio = !!option.mediaUrl;

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border-2 p-3 transition-colors",
        option.isCorrect
          ? "border-success bg-success/5"
          : "border-border hover:border-muted-foreground/50",
        !hasAudio && "border-dashed border-destructive/50"
      )}
    >
      {/* Correct answer button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size="icon"
            className="h-10 w-10 shrink-0"
            variant={option.isCorrect ? "success" : "secondary"}
            onClick={onClickCorrect}
            disabled={isDisabled}
          >
            {option.isCorrect ? (
              <CheckIcon weight="bold" className="h-5 w-5" />
            ) : (
              <span className="text-sm font-medium">
                {String.fromCharCode(65 + index)}
              </span>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {option.isCorrect
            ? "This is the correct answer"
            : "Click to mark as correct answer"}
        </TooltipContent>
      </Tooltip>

      {/* Audio player / upload area */}
      <div className="flex-1 flex items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={handleFileSelect}
          disabled={isDisabled || isUploading}
        />

        {hasAudio ? (
          <div className="flex-1 flex items-center gap-3">
            <AudioPlayer src={option.mediaUrl!} className="flex-1" />
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isDisabled || isUploading}
            >
              Replace
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            className="flex-1 h-12 border-dashed"
            onClick={() => fileInputRef.current?.click()}
            disabled={isDisabled || isUploading}
          >
            {isUploading ? (
              <CircleNotchIcon className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <SpeakerSimpleHighIcon className="h-5 w-5 mr-2" />
            )}
            {isUploading ? "Uploading..." : "Upload audio"}
          </Button>
        )}
      </div>

      {/* Caption input */}
      <Input
        placeholder="Label (optional)"
        className="h-10 w-40 text-sm"
        value={option.text}
        onChange={(e) => {
          if (isDisabled) return;
          onChange({ text: e.target.value });
        }}
        disabled={isDisabled}
      />

      {/* Delete button */}
      {!isDisabled && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              className="h-10 w-10 shrink-0"
              variant="ghost"
              onClick={onDelete}
            >
              <TrashIcon className="h-4 w-4 text-muted-foreground" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Delete option</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
};

export default EditQuestion;

// Default Likert scale labels for common scales
const DEFAULT_LIKERT_LABELS: Record<number, string[]> = {
  3: ["Disagree", "Neutral", "Agree"],
  4: ["Strongly Disagree", "Disagree", "Agree", "Strongly Agree"],
  5: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"],
  7: ["Strongly Disagree", "Disagree", "Somewhat Disagree", "Neutral", "Somewhat Agree", "Agree", "Strongly Agree"],
};

/**
 * Likert Scale Settings Component
 * Allows organizers to configure the number of scale points and custom labels.
 */
const LikertScaleSettings = ({
  scalePoints,
  labels,
  onScalePointsChange,
  onLabelsChange,
}: {
  scalePoints: number;
  labels?: string[];
  onScalePointsChange: (points: number) => void;
  onLabelsChange: (labels: string[]) => void;
}) => {
  const defaultLabels = DEFAULT_LIKERT_LABELS[scalePoints] || Array.from({ length: scalePoints }, (_, i) => `${i + 1}`);
  const currentLabels = labels || defaultLabels;

  return (
    <div className="mt-6">
      {/* Label Customization with Scale Points dropdown */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Custom Labels</Label>
          <div className="flex items-center gap-2">
            <Select
              value={scalePoints.toString()}
              onValueChange={(value) => onScalePointsChange(parseInt(value))}
            >
              <SelectTrigger className="h-8 w-[110px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[3, 4, 5, 7].map((points) => (
                  <SelectItem key={points} value={points.toString()}>
                    {points} points
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onLabelsChange(defaultLabels)}
            >
              Reset
            </Button>
          </div>
        </div>
        <div className="grid gap-2">
          {currentLabels.map((label, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full border border-muted-foreground/30 flex items-center justify-center text-[10px] text-muted-foreground shrink-0">
                {index + 1}
              </span>
              <Input
                value={label}
                onChange={(e) => {
                  const newLabels = [...currentLabels];
                  newLabels[index] = e.target.value;
                  onLabelsChange(newLabels);
                }}
                placeholder={`Label ${index + 1}`}
                className="h-8 text-sm"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Preset slider ranges
const SLIDER_PRESETS = [
  { value: "0-10", label: "0 to 10", min: 0, max: 10 },
  { value: "1-5", label: "1 to 5", min: 1, max: 5 },
  { value: "1-10", label: "1 to 10", min: 1, max: 10 },
  { value: "0-100", label: "0 to 100", min: 0, max: 100 },
];

/**
 * Slider Scale Settings Component
 * Simple configuration with preset ranges and optional labels.
 */
const SliderScaleSettings = ({
  min,
  max,
  minLabel,
  maxLabel,
  onMinChange,
  onMaxChange,
  onMinLabelChange,
  onMaxLabelChange,
}: {
  min: number;
  max: number;
  step: number;
  minLabel?: string;
  maxLabel?: string;
  showValue: boolean;
  onMinChange: (value: number) => void;
  onMaxChange: (value: number) => void;
  onStepChange: (value: number) => void;
  onMinLabelChange: (value: string) => void;
  onMaxLabelChange: (value: string) => void;
  onShowValueChange: (value: boolean) => void;
}) => {
  // Find matching preset or "custom"
  const currentPreset = SLIDER_PRESETS.find(p => p.min === min && p.max === max)?.value || "custom";

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Slider Range</Label>
          <Select
            value={currentPreset}
            onValueChange={(value) => {
              const preset = SLIDER_PRESETS.find(p => p.value === value);
              if (preset) {
                onMinChange(preset.min);
                onMaxChange(preset.max);
              }
            }}
          >
            <SelectTrigger className="h-8 w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SLIDER_PRESETS.map((preset) => (
                <SelectItem key={preset.value} value={preset.value}>
                  {preset.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Labels */}
        <div className="grid grid-cols-2 gap-3">
          <Input
            value={minLabel || ""}
            onChange={(e) => onMinLabelChange(e.target.value)}
            placeholder={`Min label (${min})`}
            className="h-8 text-sm"
          />
          <Input
            value={maxLabel || ""}
            onChange={(e) => onMaxLabelChange(e.target.value)}
            placeholder={`Max label (${max})`}
            className="h-8 text-sm"
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Ranking Settings Component
 * Allows organizers to configure scoring method for ranking questions.
 */
const RankingSettings = ({
  scoringType,
  onScoringTypeChange,
}: {
  scoringType: "exact" | "per-position";
  onScoringTypeChange: (type: "exact" | "per-position") => void;
}) => {
  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Scoring Method</Label>
          <Select
            value={scoringType}
            onValueChange={(value) => onScoringTypeChange(value as "exact" | "per-position")}
          >
            <SelectTrigger className="h-8 w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="exact">Exact Match</SelectItem>
              <SelectItem value="per-position">Per Position</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <p className="text-xs text-muted-foreground">
          {scoringType === "exact"
            ? "Participant must rank all items in the exact correct order to earn points."
            : "Participant earns partial credit for each item in the correct position."}
        </p>
      </div>
    </div>
  );
};

/**
 * Ranking Options Component
 * Allows organizers to create and reorder ranking items.
 * The order of items in the list represents the correct ranking order.
 */
const RankingOptions = ({
  value,
  onChange,
  isDisabled = false,
}: {
  value: NonNullable<DataModel["question"]["document"]["options"]>;
  onChange: (options: NonNullable<DataModel["question"]["document"]["options"]>) => void;
  isDisabled?: boolean;
}) => {
  const maxOptions = 10;
  const minOptions = 2;

  // Auto-initialize with default items if empty
  useEffect(() => {
    if (!value || value.length === 0) {
      const defaultItems = Array.from({ length: 3 }, () => ({
        id: nanoid(5),
        text: "",
        isCorrect: true,
      }));
      onChange(defaultItems);
    }
  }, [value, onChange]);

  // Validation
  const hasTooFewOptions = value.length < minOptions;
  const hasEmptyOptions = value.some((option) => !option.text || option.text.trim() === "");

  return (
    <LayoutTransition className="flex flex-col gap-2">
      <Reorder.Group
        className="flex flex-col gap-2 mt-2 text-sm"
        onReorder={(newOrder) => {
          if (!isDisabled) {
            onChange(newOrder);
          }
        }}
        values={value}
      >
        {value.map((option, index) => (
          <RankingOptionItem
            key={option.id}
            option={option}
            index={index}
            onChange={(updates) => {
              if (isDisabled) return;
              onChange(value.map((item) => (item.id === option.id ? { ...item, ...updates } : item)));
            }}
            onDelete={() => {
              if (isDisabled || value.length <= minOptions) return;
              onChange(value.filter((item) => item.id !== option.id));
            }}
            isDisabled={isDisabled}
            canDelete={value.length > minOptions}
          />
        ))}
      </Reorder.Group>

      {/* Add Item Button */}
      {!isDisabled && value.length < maxOptions && (
        <div className="mt-4 mx-auto">
          <Button
            variant="outline"
            className="w-max border-dashed"
            onClick={() => {
              const newOption = {
                id: nanoid(5),
                text: "",
                isCorrect: true,
              };
              onChange([...value, newOption]);
            }}
          >
            <PlusIcon className="mr-2" />
            Add Item
          </Button>
        </div>
      )}

      {/* Validation warnings */}
      {hasTooFewOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          At least {minOptions} items are required
        </div>
      )}
      {hasEmptyOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          All items must have text content
        </div>
      )}
    </LayoutTransition>
  );
};

/**
 * Ranking Option Item Component
 */
const RankingOptionItem = ({
  option,
  index,
  onChange,
  onDelete,
  isDisabled = false,
  canDelete = true,
}: {
  option: NonNullable<DataModel["question"]["document"]["options"]>[number];
  index: number;
  onChange: (updates: Partial<NonNullable<DataModel["question"]["document"]["options"]>[number]>) => void;
  onDelete: () => void;
  isDisabled?: boolean;
  canDelete?: boolean;
}) => {
  const control = useDragControls();
  const isEmptyOption = !option.text || option.text.trim() === "";

  return (
    <Reorder.Item
      value={option}
      className="flex flex-row items-center gap-2"
      dragListener={false}
      dragControls={control}
    >
      {/* Rank number badge */}
      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary text-sm font-semibold shrink-0">
        #{index + 1}
      </div>

      {/* Text input */}
      <Input
        placeholder={`Item ${index + 1}`}
        className={cn("h-9 flex-1", isEmptyOption && "border-destructive")}
        value={option.text}
        onChange={(e) => {
          if (isDisabled) return;
          onChange({ text: e.target.value });
        }}
        disabled={isDisabled}
      />

      {/* Drag handle and delete */}
      {!isDisabled && (
        <div className="flex items-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onPointerDown={(e) => control.start(e)}
                variant="ghost"
                size="icon"
                className="cursor-grab active:cursor-grabbing"
              >
                <DotsSixVerticalIcon className="text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Drag to set correct order</TooltipContent>
          </Tooltip>
          {canDelete && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={onDelete}>
                  <TrashIcon className="text-muted-foreground" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete item</TooltipContent>
            </Tooltip>
          )}
        </div>
      )}
    </Reorder.Item>
  );
};

const Pagination = ({ referenceId }: { referenceId: string }) => {
  const { questionId, selectedSectionId, testId } = useSearch({
    from: "/(organizer)/app/questions/details",
  });
  const navigate = useNavigate();

  const questions = useQuery(api.organizer.question.getAllByReferenceId, {
    referenceId,
  });
  const currentQuestion = useMemo(() => {
    return questions?.find((question) => question._id === questionId);
  }, [questions, questionId]);

  return (
    <LayoutTransition className="flex flex-row items-center gap-2">
      <Button
        variant={"outline"}
        size={"icon"}
        disabled={currentQuestion?.order === 1}
        onClick={() => {
          if (!currentQuestion) return;
          const previousQuestion = questions?.[currentQuestion?.order - 2];
          if (previousQuestion) {
            navigate({
              to: "/app/questions/details",
              search: {
                questionId: previousQuestion._id,
                selectedSectionId,
                testId,
              },
            });
          }
        }}
      >
        <CaretLeftIcon />
      </Button>
      {questions && currentQuestion ? (
        <div className="gap-0.5 flex flex-row items-center text-base select-none">
          {currentQuestion?.order}
          <span className="text-sm">/</span>
          {questions?.length}
        </div>
      ) : (
        <CircleNotchIcon className="size-4 animate-spin" />
      )}
      <Button
        variant={"outline"}
        size={"icon"}
        disabled={currentQuestion?.order === questions?.length}
        onClick={() => {
          if (!currentQuestion) return;
          const nextQuestion = questions?.[currentQuestion?.order];
          if (nextQuestion) {
            navigate({
              to: "/app/questions/details",
              search: {
                questionId: nextQuestion._id,
                selectedSectionId,
                testId,
              },
            });
          }
        }}
      >
        <CaretRightIcon />
      </Button>
    </LayoutTransition>
  );
};
