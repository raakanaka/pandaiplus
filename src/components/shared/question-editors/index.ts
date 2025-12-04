import { lazy } from "react";
import type { QuestionType } from "@/lib/question-type";

/**
 * Editor types available for questions.
 * Each question type maps to one of these editor types.
 */
export type QuestionEditorType = "rich-text" | "fill-in-the-blank";

/**
 * Maps question types to their editor type.
 * This determines which editor component to load.
 */
export function getQuestionEditorType(questionType: QuestionType): QuestionEditorType {
  switch (questionType) {
    case "fill-the-blank":
      return "fill-in-the-blank";
    // All other types use rich-text editor
    default:
      return "rich-text";
  }
}

/**
 * Lazy-loaded editor components.
 * Only the needed editor is loaded based on question type.
 */
export const QuestionEditors = {
  "rich-text": lazy(() => import("./rich-text-editor")),
  "fill-in-the-blank": lazy(() => import("./fill-in-the-blank-editor")),
} as const;
