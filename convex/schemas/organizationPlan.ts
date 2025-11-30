import { defineTable } from "convex/server";
import { v } from "convex/values";

export const planType = v.union(
  v.literal("free"),
  v.literal("pro"),
  v.literal("max")
);

export const organizationPlan = defineTable({
  organizationId: v.id("organization"),
  plan: planType,
  // Custom limits override (optional) - set to override default plan limits
  customLimits: v.optional(
    v.object({
      // AI features (monthly)
      aiQuestionGeneration: v.optional(v.number()),
      aiTranslation: v.optional(v.number()),
      aiOptions: v.optional(v.number()),
      aiAnalysis: v.optional(v.number()),
      // Platform limits (monthly)
      results: v.optional(v.number()),
      // Real-time limits
      members: v.optional(v.number()),
      activeTests: v.optional(v.number()),
      concurrentParticipants: v.optional(v.number()),
    })
  ),
  createdAt: v.number(),
  updatedAt: v.number(),
}).index("by_organization", ["organizationId"]);
