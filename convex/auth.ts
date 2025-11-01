import { convexAuth } from "@convex-dev/auth/server";
import Google from "@auth/core/providers/google";
import { MutationCtx } from "./_generated/server";
import {
  AnyDataModel,
  GenericMutationCtx,
  GenericMutationCtxWithTable,
} from "convex/server";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Google({})],
  callbacks: {
    async createOrUpdateUser(ctx: MutationCtx, args) {
      if (args.existingUserId) {
        // Optionally merge updated fields into the existing user object here
        return args.existingUserId;
      }

      const existingUser = await ctx.db
        .query("users")
        .withIndex("email", (q) => q.eq("email", args.profile.email))
        .first();

      if (existingUser) {
        return existingUser._id;
      }

      return ctx.db.insert("users", {
        ...args.profile,
      });
    },
  },
});
