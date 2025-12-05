import type { MediaType } from "@/components/shared/editor/editor.media-upload";
import { Button } from "@/components/ui/button";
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
import { Suspense, useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Separator } from "@/components/ui/separator";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Reorder, useDragControls } from "motion/react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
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

  const { allowMultipleAnswers, options, question: watchedQuestionText, type: watchedType } = watch();
  const isOptionsType =
    watchedType === "multiple-choice" || watchedType === "yes-or-no";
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

  useEffect(() => {
    if (question) {
      reset(question);
    }
  }, [question, reset]);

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

    // Validate options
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

    try {
      await updateQuestion({
        id: question._id,
        data: {
          question: data.question,
          type: data.type,
          options: data.options,
          allowMultipleAnswers: data.allowMultipleAnswers,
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
                onValueChange={(value) => {
                  if (isTestFinished) return;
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
          <ParticipantPreview questionType={watchedType} />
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

export default EditQuestion;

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
