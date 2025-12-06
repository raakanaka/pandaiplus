import { v } from "convex/values";
import { mutation, action, query } from "./_generated/server";
import { ConvexError } from "convex/values";
import { sendEmail } from "./common/email";
import { getAuthUserId } from "@convex-dev/auth/server";

/**
 * Request email verification code.
 * Sends an 8-digit OTP to the user's email.
 */
export const requestVerification = action({
  args: {
    email: v.string(),
  },
  handler: async (ctx, { email }) => {
    const normalizedEmail = email.toLowerCase().trim();

    // Check user exists
    const userExists = await ctx.runMutation(
      "emailVerification:checkUserExists" as any,
      { email: normalizedEmail }
    );

    if (!userExists) {
      throw new ConvexError({ message: "No account found with this email." });
    }

    // Generate 8-digit OTP
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    const token = (array[0] % 100000000).toString().padStart(8, "0");

    // Store token (expires in 15 minutes)
    await ctx.runMutation("emailVerification:storeToken" as any, {
      email: normalizedEmail,
      token,
      expiresAt: Date.now() + 15 * 60 * 1000,
    });

    // Send email
    const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 480px; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
          <tr>
            <td style="padding: 40px 32px;">
              <h1 style="margin: 0 0 24px 0; font-size: 20px; font-weight: 600; color: #111827; text-align: center;">
                Verify your email
              </h1>
              <p style="margin: 0 0 24px 0; font-size: 14px; color: #6b7280; line-height: 1.6; text-align: center;">
                Use the code below to verify your email address. This code will expire in 15 minutes.
              </p>
              <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; text-align: center; margin: 0 0 24px 0;">
                <span style="font-size: 32px; font-weight: 700; letter-spacing: 4px; color: #111827; font-family: 'SF Mono', Monaco, 'Courier New', monospace;">
                  ${token}
                </span>
              </div>
              <p style="margin: 0; font-size: 12px; color: #9ca3af; text-align: center;">
                If you didn't create an account, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 24px 32px; background-color: #f9fafb; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; font-size: 12px; color: #9ca3af; text-align: center;">
                © ${new Date().getFullYear()} Evaly. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim();

    const result = await sendEmail({
      to: normalizedEmail,
      subject: `Verify your email - ${token}`,
      htmlBody,
    });

    if (!result.emailSent && !result.success) {
      throw new ConvexError({
        message: "Failed to send email. Please try again.",
      });
    }

    // In dev mode without email configured, log the code
    if (!result.emailSent) {
      console.log(`[DEV] Email verification code for ${normalizedEmail}: ${token}`);
    }

    return { success: true };
  },
});

/**
 * Internal mutation to check if user exists
 */
export const checkUserExists = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, { email }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", email))
      .first();

    return user !== null;
  },
});

/**
 * Internal mutation to store verification token
 */
export const storeToken = mutation({
  args: {
    email: v.string(),
    token: v.string(),
    expiresAt: v.number(),
  },
  handler: async (ctx, { email, token, expiresAt }) => {
    // Invalidate any existing tokens for this email
    const existingTokens = await ctx.db
      .query("emailVerificationTokens")
      .withIndex("email", (q) => q.eq("email", email))
      .collect();

    for (const t of existingTokens) {
      await ctx.db.delete(t._id);
    }

    // Store new token
    await ctx.db.insert("emailVerificationTokens", {
      email,
      token,
      expiresAt,
      used: false,
    });
  },
});

/**
 * Verify the email code and mark user as verified
 */
export const verifyEmail = mutation({
  args: {
    email: v.string(),
    code: v.string(),
  },
  handler: async (ctx, { email, code }) => {
    const normalizedEmail = email.toLowerCase().trim();

    const tokenRecord = await ctx.db
      .query("emailVerificationTokens")
      .withIndex("email", (q) => q.eq("email", normalizedEmail))
      .first();

    if (!tokenRecord) {
      throw new ConvexError({ message: "Invalid or expired code." });
    }

    if (tokenRecord.used) {
      throw new ConvexError({ message: "This code has already been used." });
    }

    if (tokenRecord.expiresAt < Date.now()) {
      throw new ConvexError({
        message: "This code has expired. Please request a new one.",
      });
    }

    if (tokenRecord.token !== code) {
      throw new ConvexError({ message: "Invalid code." });
    }

    // Mark token as used
    await ctx.db.patch(tokenRecord._id, { used: true });

    // Update user's emailVerificationTime
    const user = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", normalizedEmail))
      .first();

    if (user) {
      await ctx.db.patch(user._id, {
        emailVerificationTime: Date.now(),
      });
    }

    return { success: true };
  },
});

/**
 * Get current authenticated user's email verification status
 */
export const getVerificationStatus = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const user = await ctx.db.get(userId);
    if (!user) {
      return null;
    }

    return {
      email: user.email,
      isVerified: !!user.emailVerificationTime,
      verifiedAt: user.emailVerificationTime,
    };
  },
});
