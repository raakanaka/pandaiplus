/**
 * Reusable email sending utilities
 * This module provides a generic interface for sending emails via Plunk
 */

interface SendEmailParams {
  to: string;
  subject: string;
  htmlBody: string;
  from?: string;
  replyTo?: string;
}

/**
 * Send an email via Plunk email service
 *
 * Required environment variables:
 * - PLUNK_API_KEY: Your Plunk API key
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
  const { to, subject, htmlBody, from, replyTo } = params;

  // Log email data for debugging
  console.log("📧 Preparing to send email:", {
    to,
    subject,
    from: from || process.env.PLUNK_FROM_EMAIL || "(Plunk default)",
  });

  // ============================================================================
  // TODO: Integrate with Plunk Email Service
  // ============================================================================
  //
  // Uncomment and implement this section when ready:
  //
  // const plunkApiKey = process.env.PLUNK_API_KEY;
  // if (!plunkApiKey) {
  //   console.warn("Plunk API key not configured. Email not sent.");
  //   return { success: true, emailSent: false };
  // }
  //
  // try {
  //   const response = await fetch("https://api.useplunk.com/v1/send", {
  //     method: "POST",
  //     headers: {
  //       "Content-Type": "application/json",
  //       "Authorization": `Bearer ${plunkApiKey}`,
  //     },
  //     body: JSON.stringify({
  //       to,
  //       subject,
  //       body: htmlBody,
  //       // Optional fields:
  //       from: from || process.env.PLUNK_FROM_EMAIL,
  //       name: "Evaly",
  //       reply_to: replyTo || "noreply@evaly.com",
  //     }),
  //   });
  //
  //   if (!response.ok) {
  //     const errorData = await response.json();
  //     console.error("Plunk API Error:", response.status, errorData);
  //     throw new Error(`Failed to send email: ${response.status}`);
  //   }
  //
  //   const result = await response.json();
  //   console.log("✅ Email sent successfully via Plunk:", result);
  //
  //   return { success: true, emailSent: true };
  // } catch (error) {
  //   console.error("Error sending email:", error);
  //   return {
  //     success: true,
  //     emailSent: false,
  //     error: error instanceof Error ? error.message : "Unknown error",
  //   };
  // }
  // ============================================================================

  // For now, just log and return success
  console.log("⚠️ Email integration not yet implemented. Email prepared but not sent.");
  console.log("Email preview:", {
    to,
    subject,
    htmlBodyLength: htmlBody.length,
  });

  return {
    success: true,
    emailSent: false,
    error: "Email integration pending - Plunk setup required",
  };
}
