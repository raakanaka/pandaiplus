import { defineTable } from "convex/server";
import { v } from "convex/values";

export const userGroup = defineTable({
  name: v.string(),
  description: v.optional(v.string()),
  organizationId: v.id("organization"),
  createdByOrganizerId: v.id("organizer"),
  deletedAt: v.optional(v.number()),
}).index("by_organization_id", ["organizationId"]);
