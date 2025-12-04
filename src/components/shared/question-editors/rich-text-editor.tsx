import { Editor } from "@/components/shared/editor/editor";
import type { QuestionEditorProps } from "./types";

/**
 * Rich text editor for question content.
 * Uses TipTap editor with full formatting capabilities.
 * Used by: multiple-choice, yes-or-no, text-field, and other question types.
 */
export default function RichTextEditor({
  value,
  onChange,
  disabled,
  onContentLengthChange,
  onMediaUpload,
}: QuestionEditorProps) {
  return (
    <Editor
      disabled={disabled}
      onContentLengthChange={onContentLengthChange}
      value={value}
      onChange={onChange}
      placeholder="Type your question here..."
      onMediaUpload={onMediaUpload}
    />
  );
}
