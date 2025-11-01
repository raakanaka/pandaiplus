import { defineTable } from "convex/server";
import { v } from "convex/values";

export const organizer = defineTable({
  userId: v.id("users"),
  organizationId: v.id("organization"),
  level: v.union(v.literal("owner"), v.literal("admin")),
  deletedAt: v.optional(v.number()),
})
  .index("by_user_id", ["userId"])
  .index("by_organization_id", ["organizationId"]);