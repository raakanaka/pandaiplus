import { defineTable } from "convex/server";
import { v } from "convex/values";

export const userGroupMember = defineTable({
  userGroupId: v.id("userGroup"),
  email: v.string(),
  deletedAt: v.optional(v.number()),
})
  .index("by_user_group_id", ["userGroupId"])
  .index("by_email", ["email"]);
