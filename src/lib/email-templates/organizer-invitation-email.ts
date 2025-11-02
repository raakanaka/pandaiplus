/**
 * Email template for organization invitation
 * TODO: Customize this template with your branding and styling
 */

interface InvitationEmailParams {
  organizationName: string;
  inviterName: string;
  role: "owner" | "admin";
  inviteUrl: string;
}

export function getInvitationEmail(params: InvitationEmailParams): string {
  const { organizationName, inviterName, role, inviteUrl } = params;

  // TODO: Replace with your custom HTML email template
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #f9fafb; border-radius: 8px; padding: 32px; margin-bottom: 24px;">
          <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600; color: #111827;">
            You've been invited to join ${organizationName}
          </h1>
          <p style="margin: 0 0 24px 0; color: #6b7280; font-size: 16px;">
            ${inviterName} has invited you to join their organization as ${role === "owner" ? "an Owner" : "an Admin"}.
          </p>
          <a href="${inviteUrl}" style="display: inline-block; background-color: #111827; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 500; font-size: 16px;">
            Accept Invitation
          </a>
        </div>
        <div style="color: #9ca3af; font-size: 14px; text-align: center;">
          <p style="margin: 0 0 8px 0;">
            Or copy and paste this URL into your browser:
          </p>
          <p style="margin: 0; word-break: break-all;">
            ${inviteUrl}
          </p>
          <p style="margin: 16px 0 0 0;">
            This invitation will expire in 7 days.
          </p>
        </div>
      </body>
    </html>
  `.trim();
}
