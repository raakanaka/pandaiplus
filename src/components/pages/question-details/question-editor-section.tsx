import { Suspense } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { TextShimmer } from "@/components/ui/text-shimmer";
import type { DataModel } from "@convex/_generated/dataModel";
import type { MediaType } from "@/components/shared/editor/editor.media-upload";
import {
  getQuestionEditorType,
  QuestionEditors,
} from "@/components/shared/question-editors";

const MAX_QUESTION_LENGTH = 3000;
const MIN_QUESTION_LENGTH = 10;
const MAX_QUESTION_LENGTH_DISPLAY = 3000;

export const QuestionEditorSection = ({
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
  control: UseFormReturn<DataModel["question"]["document"]>["control"];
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
