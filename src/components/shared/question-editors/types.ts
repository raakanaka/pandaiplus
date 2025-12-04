import type { MediaType } from "@/components/shared/editor/editor.media-upload";

/**
 * Common props interface for all question editors.
 * Each editor must implement this interface for consistency.
 */
export interface QuestionEditorProps {
  /** The question text/content */
  value: string;
  /** Callback when question text changes */
  onChange: (value: string) => void;
  /** Options for the question (used by fill-in-the-blank for blank answers) */
  options: Array<{ id: string; text: string; isCorrect: boolean }>;
  /** Callback when options change */
  onOptionsChange: (options: Array<{ id: string; text: string; isCorrect: boolean }>) => void;
  /** Whether the editor is disabled */
  disabled?: boolean;
  /** Callback for content length changes (used by rich-text editor) */
  onContentLengthChange?: (length: number) => void;
  /** Callback for media upload (audio/video) */
  onMediaUpload?: (file: File, mediaType: MediaType) => Promise<string>;
}
