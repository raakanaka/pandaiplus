import { defineTable } from "convex/server";
import { v } from "convex/values";

// Type-specific settings for questions
export const questionSettingsValidator = v.optional(
  v.object({
    // Text Field settings
    placeholderText: v.optional(v.string()),
    minCharacterLimit: v.optional(v.number()),
    maxCharacterLimit: v.optional(v.number()),
    // Audio/Video Response settings
    maxDurationSeconds: v.optional(v.number()), // max recording duration in seconds (default: 600 = 10 min)
    // Likert Scale settings
    likertScalePoints: v.optional(v.number()), // number of scale points (default: 5)
    likertLabels: v.optional(v.array(v.string())), // custom labels for each point
  })
);

export const question = defineTable({
  question: v.string(),
  referenceId: v.string(), // points to testSectionId or questionLibraryId
  originalReferenceId: v.optional(v.string()), // original questionLibraryId when duplicated from library to section
  organizationId: v.id("organization"),
  order: v.number(),
  type: v.union(
    v.literal("multiple-choice"),
    v.literal("yes-or-no"),
    v.literal("image-choice"),
    v.literal("audio-choice"),
    v.literal("text-field"),
    v.literal("file-upload"),
    v.literal("fill-the-blank"),
    v.literal("audio-response"),
    v.literal("video-response"),
    v.literal("matching-pairs"),
    v.literal("slider-scale"),
    v.literal("likert-scale")
  ),
  pointValue: v.optional(v.number()),
  options: v.optional(
    v.array(
      v.object({
        id: v.string(),
        text: v.string(),
        isCorrect: v.boolean(),
        mediaUrl: v.optional(v.string()),
        mediaType: v.optional(v.string()),
        pointValue: v.optional(v.number()),
      })
    )
  ),
  allowMultipleAnswers: v.boolean(),
  settings: questionSettingsValidator, // Type-specific settings
  deletedAt: v.optional(v.number()),
}).index("by_reference_id", ["referenceId"]);
