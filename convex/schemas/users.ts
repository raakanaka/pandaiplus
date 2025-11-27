import { defineTable } from "convex/server";
import { v } from "convex/values";

export const users = defineTable({
  name: v.optional(v.string()),
  image: v.optional(v.string()),
  email: v.optional(v.string()),
  emailVerificationTime: v.optional(v.number()),
  phone: v.optional(v.string()),
  phoneVerificationTime: v.optional(v.number()),
  isAnonymous: v.optional(v.boolean()),
  selectedOrganizationId: v.optional(v.id("organization")),
  selectedOrganizerId: v.optional(v.id("organizer")),
  bio: v.optional(v.string()),
  // Deprecated: kept for backward compatibility with existing data
  jobTitle: v.optional(v.string()),
  isParticipantOnboarded: v.optional(v.boolean()),
  // Polar customer ID for subscription management
  polarCustomerId: v.optional(v.string()),
})
  .index("email", ["email"])
  .index("polarCustomerId", ["polarCustomerId"]);
