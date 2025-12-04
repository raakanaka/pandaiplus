import { FillInTheBlankEditor as FillInTheBlankEditorBase } from "@/components/shared/fill-in-the-blank-editor";
import type { QuestionEditorProps } from "./types";

/**
 * Fill-in-the-blank editor for question content.
 * Allows creating blanks by typing ___ (underscores).
 * Used by: fill-the-blank question type only.
 */
export default function FillInTheBlankEditor({
  value,
  onChange,
  options,
  onOptionsChange,
  disabled,
}: QuestionEditorProps) {
  return (
    <FillInTheBlankEditorBase
      questionText={value}
      options={options}
      onQuestionTextChange={onChange}
      onOptionsChange={onOptionsChange}
      disabled={disabled}
    />
  );
}
