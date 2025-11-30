import { defineTable } from "convex/server";
import { v } from "convex/values";

export const aiThreads = defineTable({
  // Organization context
  organizationId: v.id("organization"),
  createdBy: v.id("users"),

  // Question library this thread is generating for
  questionLibraryId: v.optional(v.id("questionLibrary")),

  // Agent thread ID for the AI conversation (string returned by createAgentThread)
  agentThreadId: v.optional(v.string()),

  // Initial prompt and input
  initialPrompt: v.string(),
  fileUrl: v.optional(v.string()), // R2 CDN URL for uploaded PDF
  selectedPages: v.optional(v.array(v.number())), // PDF pages selected

  // Thread status
  status: v.union(
    v.literal("initializing"),
    v.literal("generating"),
    v.literal("complete"),
    v.literal("failed"),
    v.literal("refining") // When user asks for modifications
  ),

  // Progress tracking
  progress: v.optional(v.number()), // 0-100 percentage
  generatedCount: v.optional(v.number()), // Number of questions generated so far

  // Model configuration
  model: v.optional(v.string()), // "gpt-4-turbo", "claude-3-opus", etc.
  temperature: v.optional(v.number()),

  // Error tracking
  error: v.optional(v.string()),

  // Metadata
  completedAt: v.optional(v.number()),
  deletedAt: v.optional(v.number()),
})
  .index("by_organization_id", ["organizationId"])
  .index("by_created_by", ["createdBy"])
  .index("by_question_library", ["questionLibraryId"])
  .index("by_status", ["status"]);

// For storing conversation history
export const aiThreadMessages = defineTable({
  threadId: v.id("aiThreads"),
  role: v.union(v.literal("user"), v.literal("assistant"), v.literal("system")),
  content: v.string(),

  // For tool calls (structured output)
  toolCalls: v.optional(v.array(v.object({
    id: v.string(),
    type: v.string(),
    function: v.object({
      name: v.string(),
      arguments: v.string(), // JSON string
    }),
  }))),

  // Metadata
  timestamp: v.number(),
})
  .index("by_thread", ["threadId"]);