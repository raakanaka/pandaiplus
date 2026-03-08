import { defineTable } from "convex/server";
import { v } from "convex/values";

export const questionGrade = defineTable({
  questionId: v.id("question"),
  participantId: v.id("users"),
  testAttemptId: v.id("testAttempt"),
  testAttemptAnswerId: v.id("testAttemptAnswer"),
  testId: v.id("test"),

  // Grading data
  manualScore: v.optional(v.number()), // Score assigned by grader
  autoScore: v.optional(v.number()), // Score from automatic grading
  finalScore: v.number(), // The score that counts
  maxScore: v.number(), // Total possible points

  // Feedback and AI
  feedback: v.optional(v.string()), // Grader's comments
  isAIGraded: v.optional(v.boolean()), // True if graded by AI Auto-Grader
  aiReasoning: v.optional(v.string()), // Feedback/Reasoning constructed by AI

  // Metadata
  gradedBy: v.optional(v.id("users")), // Who graded it
  gradedAt: v.optional(v.number()), // When it was graded

  // Flags
  needsReview: v.optional(v.boolean()), // Flagged for second review
  isOverridden: v.optional(v.boolean()), // Manual score overrides auto score

  deletedAt: v.optional(v.number()),
})
  .index("by_test_attempt", ["testAttemptId"])
  .index("by_test_participant", ["testId", "participantId"])
  .index("by_question", ["questionId"])
  .index("by_answer", ["testAttemptAnswerId"]);
