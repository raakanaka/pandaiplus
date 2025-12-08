import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { X as XIcon } from "@phosphor-icons/react/dist/csr/X";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cn, getErrorMessage } from "@/lib/utils";
import { nanoid } from "nanoid";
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
import { useEditorMediaUpload } from "@/hooks/use-editor-media-upload";
import { ParticipantPreview } from "./participant-preview";
import { Options } from "./options";
import { ImageOptions } from "./image-options";
import { AudioOptions } from "./audio-options";
import { RankingSettings, RankingOptions } from "./ranking-options";
import { LikertScaleSettings, SliderScaleSettings } from "./settings";
import { Pagination } from "./pagination";
import { QuestionEditorSection } from "./question-editor-section";
import { NavigationWarningDialog, RegradeConfirmationDialog } from "./dialogs";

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

      <NavigationWarningDialog
        open={showNavigationWarning}
        onOpenChange={setShowNavigationWarning}
        onConfirm={handleConfirmNavigation}
        onCancel={handleCancelNavigation}
      />

      <RegradeConfirmationDialog
        open={showRegradeConfirmation}
        onOpenChange={setShowRegradeConfirmation}
        affectedGradesCount={affectedGradesCount}
        onConfirm={handleConfirmRegrade}
        onCancel={handleCancelRegrade}
      />
    </LayoutTransition>
  );
};

export default EditQuestion;
