/**
 * Reusable email sending utilities
 * This module provides a generic interface for sending emails via Plunk
 */

import { ConvexError } from "convex/values";

interface SendEmailParams {
  to: string;
  subject: string;
  htmlBody: string;
  from?: string;
  replyTo?: string;
  senderName?: string;
}

/**
 * Send an email via Plunk email service
 *
 * Required environment variables:
 * - PLUNK_SECRET_API_KEY: Your Plunk API key
 * - PLUNK_API_URL: Your Plunk API url
 * - PLUNK_FROM_EMAIL: Default sender email (optional, can be overridden per email)
 *
 * @param params - Email parameters
 * @returns Promise with success status and optional error message
 */
export async function sendEmail(params: SendEmailParams): Promise<{
  success: boolean;
  emailSent: boolean;
  error?: string;
}> {
  const { to, subject, htmlBody, from, replyTo, senderName } = params;

  // Log email data for debugging
  console.log("📧 Preparing to send email:", {
    to,
    subject,
    from: from || process.env.PLUNK_FROM_EMAIL || "(Plunk default)",
    senderName: senderName || "Evaly",
  });

  const plunkApiKey = process.env.PLUNK_SECRET_API_KEY;
  const plunkApiUrl = process.env.PLUNK_API_URL
  
  if (!plunkApiKey) {
    console.warn("Plunk API key not configured. Email not sent.");
    return { success: true, emailSent: false };
  }

  if (!plunkApiUrl){
    console.warn("Plunk API url not configured. Email not sent.");
    return { success: true, emailSent: false };
  }

  
  try {
    const response = await fetch(plunkApiUrl+"/v1/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${plunkApiKey}`,
      },
      body: JSON.stringify({
        to,
        subject,
        body: htmlBody,
        from: from || process.env.PLUNK_FROM_EMAIL,
        name: senderName || "Evaly",
        reply_to: replyTo || "hello@evaly.io",
      }),
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      console.error("Plunk API Error:", response.status, errorData);
      throw new ConvexError({ message: `Failed to send email: ${response.status}` });
    }
  
    const result = await response.json();
    console.log("✅ Email sent successfully via Plunk:", result);
  
    return { success: true, emailSent: true };
  } catch (error) {
    console.error("Error sending email:", error);
    return {
      success: true,
      emailSent: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
  
}
