import { defineTable } from "convex/server";
import { v } from "convex/values";

export const organizationInvitationSchema = defineTable({
  organizationId: v.id("organization"),
  inviterUserId: v.id("users"),
  email: v.string(),
  role: v.union(v.literal("owner"), v.literal("admin")),
  token: v.string(),
  status: v.union(
    v.literal("pending"),
    v.literal("accepted"),
    v.literal("expired"),
    v.literal("revoked")
  ),
  createdAt: v.number(),
  expiresAt: v.number(),
  lastSentAt: v.optional(v.number()), // Track when email was last sent for rate limiting
})
  .index("by_email", ["email"])
  .index("by_token", ["token"])
  .index("by_organization_id", ["organizationId"])
  .index("by_organization_and_status", ["organizationId", "status"]);
