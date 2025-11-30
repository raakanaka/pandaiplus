"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { sendEmail } from "./common/email";

/**
 * Send a contact form submission email
 * This sends the message to the Evaly team
 */
export const sendContactMessage = action({
  args: {
    name: v.string(),
    email: v.string(),
    subject: v.optional(v.string()),
    message: v.string(),
  },
  handler: async (_ctx, args) => {
    const { name, email, subject, message } = args;

    const emailSubject = subject
      ? `[Evaly Contact] ${subject}`
      : `[Evaly Contact] New message from ${name}`;

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a1a1a; margin-bottom: 24px;">New Contact Form Submission</h2>

        <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
          <p style="margin: 0 0 8px 0;"><strong>From:</strong> ${name}</p>
          <p style="margin: 0 0 8px 0;"><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          ${subject ? `<p style="margin: 0;"><strong>Subject:</strong> ${subject}</p>` : ""}
        </div>

        <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px;">
          <h3 style="color: #374151; margin: 0 0 12px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Message</h3>
          <p style="color: #1a1a1a; line-height: 1.6; margin: 0; white-space: pre-wrap;">${message}</p>
        </div>

        <p style="color: #6b7280; font-size: 12px; margin-top: 24px;">
          This message was sent from the Evaly contact form.
        </p>
      </div>
    `;

    const result = await sendEmail({
      to: "fahreziadh@gmail.com",
      subject: emailSubject,
      htmlBody,
      replyTo: email,
      senderName: `Evaly Contact - ${name}`,
    });

    if (!result.emailSent) {
      console.warn("Contact email not sent:", result.error);
    }

    return { success: true };
  },
});
