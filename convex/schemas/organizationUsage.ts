import { defineTable } from "convex/server";
import { v } from "convex/values";

export const organizationUsage = defineTable({
  organizationId: v.id("organization"),
  // Month in format "YYYY-MM" for easy querying and auto-reset
  month: v.string(),

  // AI Usage counters
  aiQuestionGeneration: v.number(), // generateQuestions, refineQuestions, generateMoreQuestions
  aiTranslation: v.number(), // translateQuestions (per batch)
  aiOptions: v.number(), // regenerateOptions, addOptionsToQuestion

  // Platform usage
  results: v.number(), // test submissions/results this month

  // Future
  aiAnalysis: v.number(), // automation analysis (placeholder)

  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index("by_organization", ["organizationId"])
  .index("by_organization_month", ["organizationId", "month"]);
