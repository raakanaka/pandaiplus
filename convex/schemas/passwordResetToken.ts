import { defineTable } from "convex/server";
import { v } from "convex/values";

export const passwordResetTokens = defineTable({
  email: v.string(),
  token: v.string(),
  expiresAt: v.number(),
  used: v.boolean(),
})
  .index("email", ["email"])
  .index("token", ["token"]);
