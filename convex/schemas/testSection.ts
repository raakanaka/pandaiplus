import { v } from "convex/values";
import { defineTable } from "convex/server";

export const testSection = defineTable({
  title: v.string(),
  duration: v.optional(v.number()),
  order: v.number(),
  testId: v.id("test"),
  description: v.optional(v.string()),
  scoringMode: v.optional(
    v.union(
      v.literal("percentage"), // e.g. 80%
      v.literal("point-based"),// e.g. 400 pts
      v.literal("weighted"),   // TKP 1-5 pts
      v.literal("penalty"),    // TNI/POLRI: Right +4, Wrong -1
      v.literal("irt")         // SNBT: Item Response Theory
    )
  ), // Defaults to "percentage" if not set

  passingGrade: v.optional(v.number()), // Section-specific passing threshold
  strictTimeEnforcement: v.optional(v.boolean()), // Auto-submit when duration ends

  deletedAt: v.optional(v.number()),
}).index("by_test_id", ["testId"]);
