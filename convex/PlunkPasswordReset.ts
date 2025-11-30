import { Email } from "@convex-dev/auth/providers/Email";

/**
 * Custom email provider for password reset using Plunk
 * Generates an 8-digit OTP and sends it via Plunk email service
 */
export const PlunkPasswordReset = Email({
  id: "plunk-password-reset",
  maxAge: 60 * 15, // 15 minutes expiry

  async generateVerificationToken() {
    // Generate a random 8-digit code
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    const code = (array[0] % 100000000).toString().padStart(8, "0");
    return code;
  },

  async sendVerificationRequest({ identifier: email, token }) {
    const plunkApiKey = process.env.PLUNK_SECRET_API_KEY;
    const plunkApiUrl = process.env.PLUNK_API_URL;

    if (!plunkApiKey || !plunkApiUrl) {
      console.warn("Plunk API not configured. Password reset email not sent.");
      console.log(`[DEV] Password reset code for ${email}: ${token}`);
      return;
    }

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
                Reset your password
              </h1>
              <p style="margin: 0 0 24px 0; font-size: 14px; color: #6b7280; line-height: 1.6; text-align: center;">
                Use the code below to reset your password. This code will expire in 15 minutes.
              </p>
              <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; text-align: center; margin: 0 0 24px 0;">
                <span style="font-size: 32px; font-weight: 700; letter-spacing: 4px; color: #111827; font-family: 'SF Mono', Monaco, 'Courier New', monospace;">
                  ${token}
                </span>
              </div>
              <p style="margin: 0; font-size: 12px; color: #9ca3af; text-align: center;">
                If you didn't request this, you can safely ignore this email.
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

    try {
      const response = await fetch(`${plunkApiUrl}/v1/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${plunkApiKey}`,
        },
        body: JSON.stringify({
          to: email,
          subject: "Reset your password - Evaly",
          body: htmlBody,
          from: process.env.PLUNK_FROM_EMAIL,
          name: "Evaly",
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Plunk API Error:", response.status, errorData);
        throw new Error(`Failed to send password reset email: ${response.status}`);
      }
    } catch (error) {
      console.error("Error sending password reset email:", error);
      throw error;
    }
  },
});
