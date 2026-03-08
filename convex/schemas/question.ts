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
    // Slider Scale settings
    sliderMin: v.optional(v.number()), // minimum value (default: 0)
    sliderMax: v.optional(v.number()), // maximum value (default: 10)
    sliderStep: v.optional(v.number()), // step increment (default: 1, use 0.1 for continuous)
    sliderMinLabel: v.optional(v.string()), // custom label for min endpoint (e.g., "Poor")
    sliderMaxLabel: v.optional(v.string()), // custom label for max endpoint (e.g., "Excellent")
    sliderShowValue: v.optional(v.boolean()), // show numeric value while sliding (default: true)
    // Ranking settings
    rankingScoringType: v.optional(v.union(v.literal("exact"), v.literal("per-position"))), // scoring method (default: "exact")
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
    v.literal("likert-scale"),
    v.literal("ranking")
  ),
  pointValue: v.optional(v.number()),
  penaltyPoints: v.optional(v.number()), // e.g., -1 for wrong answer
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
