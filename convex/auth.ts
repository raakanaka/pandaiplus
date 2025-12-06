import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import Google from "@auth/core/providers/google";
import type { MutationCtx } from "./_generated/server";
import { PlunkPasswordReset } from "./PlunkPasswordReset";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Google({ allowDangerousEmailAccountLinking: true }),
    Password({ reset: PlunkPasswordReset }),
  ],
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

      // Set emailVerificationTime for OAuth users (Google, etc.) since their email is already verified
      const emailVerificationTime = args.profile.emailVerified ? Date.now() : undefined;

      return ctx.db.insert("users", {
        ...args.profile,
        image: "https://www.evaly.io/images/avatar-placeholder.png", // default avatar
        emailVerificationTime,
      });
    },
  },
});
