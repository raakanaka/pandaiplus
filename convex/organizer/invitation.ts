import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query, action } from "../_generated/server";
import { ConvexError, v } from "convex/values";
import { api, internal } from "../_generated/api";
import { requireAuth, requireCanManageOrganization } from "../common/permissions";
import { checkMembersLimit } from "../common/usage";
import { NOTIFICATION_TYPES } from "../common/notificationTypes";

/**
 * Generate a random invite token
 */
function generateInviteToken(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

/**
 * Create an invitation to join an organization
 */
export const createInvitation = mutation({
  args: {
    organizationId: v.id("organization"),
    email: v.string(),
    role: v.union(v.literal("owner"), v.literal("admin")),
  },
  handler: async (ctx, args) => {
    const userId = await requireAuth(ctx);
    await requireCanManageOrganization(ctx, args.organizationId);

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(args.email)) {
      throw new ConvexError({ message: "Invalid email address" });
    }

    // Check if user is already a member
    const existingMember = await ctx.db
      .query("organizer")
      .withIndex("by_organization_id", (q) => q.eq("organizationId", args.organizationId))
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    for (const member of existingMember) {
      const user = await ctx.db.get(member.userId);
      if (user?.email?.toLowerCase() === args.email.toLowerCase()) {
        throw new ConvexError({ message: "This user is already a member of the organization" });
      }
    }

    // Check members limit before allowing new invitation
    const membersCheck = await checkMembersLimit(ctx, args.organizationId);
    if (!membersCheck.allowed) {
      throw new ConvexError({
        message: `Your team has reached the maximum of ${membersCheck.limit} member(s) on your current plan. Upgrade to add more team members.`,
        code: "MEMBERS_LIMIT_EXCEEDED",
        title: "Team Member Limit Reached",
        display: "dialog",
        action: "Upgrade Plan",
        redirect: "/app/settings?tab=billing",
        current: membersCheck.current,
        limit: membersCheck.limit,
        plan: membersCheck.plan,
      });
    }

    // Check if there's already a pending invitation for this email
    const existingInvitation = await ctx.db
      .query("organizationInvitation")
      .withIndex("by_email", (q) => q.eq("email", args.email.toLowerCase()))
      .filter((q) =>
        q.and(
          q.eq(q.field("organizationId"), args.organizationId),
          q.eq(q.field("status"), "pending")
        )
      )
      .first();

    if (existingInvitation) {
      throw new ConvexError({ message: "An invitation for this email is already pending" });
    }

    // Generate unique token
    let token = generateInviteToken();
    let tokenExists = await ctx.db
      .query("organizationInvitation")
      .withIndex("by_token", (q) => q.eq("token", token))
      .first();

    // Regenerate if collision (very unlikely)
    while (tokenExists) {
      token = generateInviteToken();
      tokenExists = await ctx.db
        .query("organizationInvitation")
        .withIndex("by_token", (q) => q.eq("token", token))
        .first();
    }

    // Create invitation (expires in 7 days)
    const now = Date.now();
    const expiresAt = now + 7 * 24 * 60 * 60 * 1000;
    const invitationId = await ctx.db.insert("organizationInvitation", {
      organizationId: args.organizationId,
      inviterUserId: userId,
      email: args.email.toLowerCase(),
      role: args.role,
      token,
      status: "pending",
      createdAt: now,
      expiresAt,
      lastSentAt: now, // Track when email was sent
    });

    // Schedule email to be sent asynchronously
    await ctx.scheduler.runAfter(0, api.organizer.invitation.sendInvitationEmail, {
      invitationId,
    });

    return {
      success: true,
      invitationId,
      token,
    };
  },
});

/**
 * Get invitation details by token (for the acceptance page)
 */
export const getInvitation = query({
  args: {
    token: v.string(),
  },
  handler: async (ctx, args) => {
    const invitation = await ctx.db
      .query("organizationInvitation")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (!invitation) {
      return null;
    }

    // Get organization details
    const organization = await ctx.db.get(invitation.organizationId);
    if (!organization || organization.deletedAt) {
      return null;
    }

    // Get inviter details
    const inviter = await ctx.db.get(invitation.inviterUserId);

    // Check if already expired
    const isExpired = invitation.expiresAt < Date.now();

    return {
      ...invitation,
      organization: {
        id: organization._id,
        name: organization.name,
        type: organization.type,
        image: organization.image,
      },
      inviter: {
        name: inviter?.name || "Unknown",
        email: inviter?.email,
      },
      isExpired,
    };
  },
});

/**
 * Accept an invitation and join the organization
 */
export const acceptInvitation = mutation({
  args: {
    token: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireAuth(ctx);
    const user = await ctx.db.get(userId);

    if (!user?.email) {
      throw new ConvexError({ message: "User email not found" });
    }

    // Get invitation
    const invitation = await ctx.db
      .query("organizationInvitation")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (!invitation) {
      throw new ConvexError({ message: "Invitation not found" });
    }

    // Validate invitation
    if (invitation.status !== "pending") {
      throw new ConvexError({ message: `Invitation has already been ${invitation.status}` });
    }

    if (invitation.expiresAt < Date.now()) {
      // Mark as expired
      await ctx.db.patch(invitation._id, { status: "expired" });
      throw new ConvexError({ message: "Invitation has expired" });
    }

    if (invitation.email.toLowerCase() !== user.email.toLowerCase()) {
      throw new ConvexError({ message: "This invitation was sent to a different email address" });
    }

    // Check if user is already a member
    const existingMembership = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.eq(q.field("organizationId"), invitation.organizationId),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .first();

    if (existingMembership) {
      // Mark invitation as accepted anyway
      await ctx.db.patch(invitation._id, { status: "accepted" });
      throw new ConvexError({ message: "You are already a member of this organization" });
    }

    // Create organizer record
    const organizerId = await ctx.db.insert("organizer", {
      userId,
      organizationId: invitation.organizationId,
      level: invitation.role,
    });

    // Mark invitation as accepted
    await ctx.db.patch(invitation._id, { status: "accepted" });

    // If user has no selected organization, select this one
    if (!user.selectedOrganizationId) {
      await ctx.db.patch(userId, {
        selectedOrganizationId: invitation.organizationId,
        selectedOrganizerId: organizerId,
      });
    }

    // Send notification to existing organizers
    await ctx.scheduler.runAfter(
      0,
      internal.internal.notifications.createNotification,
      {
        organizationId: invitation.organizationId,
        type: NOTIFICATION_TYPES.MEMBER_JOINED,
        metadata: {
          memberName: user.name,
          memberEmail: user.email,
        },
      }
    );

    return {
      success: true,
      organizationId: invitation.organizationId,
      organizerId,
    };
  },
});

/**
 * Revoke a pending invitation
 */
export const revokeInvitation = mutation({
  args: {
    invitationId: v.id("organizationInvitation"),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);

    const invitation = await ctx.db.get(args.invitationId);
    if (!invitation) {
      throw new ConvexError({ message: "Invitation not found" });
    }

    await requireCanManageOrganization(ctx, invitation.organizationId);

    if (invitation.status !== "pending") {
      throw new ConvexError({ message: "Can only revoke pending invitations" });
    }

    await ctx.db.patch(args.invitationId, { status: "revoked" });

    return {
      success: true,
    };
  },
});

/**
 * Resend an invitation (updates expiry and returns new token if needed)
 * Rate limited: Can only resend once per 15 seconds
 */
export const resendInvitation = mutation({
  args: {
    invitationId: v.id("organizationInvitation"),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);

    const invitation = await ctx.db.get(args.invitationId);
    if (!invitation) {
      throw new ConvexError({ message: "Invitation not found" });
    }

    await requireCanManageOrganization(ctx, invitation.organizationId);

    if (invitation.status !== "pending") {
      throw new ConvexError({ message: "Can only resend pending invitations" });
    }

    // Rate limiting: Check if email was sent less than 15 seconds ago
    const now = Date.now();
    const rateLimitMs = 15 * 1000; // 15 seconds
    const lastSentAt = invitation.lastSentAt || invitation.createdAt;

    if (now - lastSentAt < rateLimitMs) {
      const secondsRemaining = Math.ceil((rateLimitMs - (now - lastSentAt)) / 1000);
      throw new ConvexError({
        message: `Please wait ${secondsRemaining} second${secondsRemaining > 1 ? 's' : ''} before resending the invitation`
      });
    }

    // Extend expiry by 7 days from now
    const newExpiresAt = now + 7 * 24 * 60 * 60 * 1000;

    await ctx.db.patch(args.invitationId, {
      expiresAt: newExpiresAt,
      lastSentAt: now, // Track when email was last sent
    });

    // Resend email asynchronously
    await ctx.scheduler.runAfter(0, api.organizer.invitation.sendInvitationEmail, {
      invitationId: args.invitationId,
    });

    return {
      success: true,
      token: invitation.token,
    };
  },
});

/**
 * Get all pending invitations for an organization
 */
export const getPendingInvitations = query({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    await requireCanManageOrganization(ctx, args.organizationId);

    const invitations = await ctx.db
      .query("organizationInvitation")
      .withIndex("by_organization_and_status", (q) =>
        q.eq("organizationId", args.organizationId).eq("status", "pending")
      )
      .collect();

    // Get inviter details for each invitation
    const invitationsWithInviters = await Promise.all(
      invitations.map(async (invitation) => {
        const inviter = await ctx.db.get(invitation.inviterUserId);
        const isExpired = invitation.expiresAt < Date.now();

        return {
          ...invitation,
          inviter: {
            name: inviter?.name || "Unknown",
            email: inviter?.email,
          },
          isExpired,
        };
      })
    );

    // Sort by creation date (newest first)
    return invitationsWithInviters.sort((a, b) => b.createdAt - a.createdAt);
  },
});


/**
 * Send invitation email
 * This action is automatically triggered when an invitation is created or resent
 */
export const sendInvitationEmail = action({
  args: {
    invitationId: v.id("organizationInvitation"),
  },
  handler: async (ctx, args) => {
    // Get invitation details
    const invitation = await ctx.runQuery(api.organizer.invitation.getInvitationById, {
      invitationId: args.invitationId,
    });

    if (!invitation) {
      throw new ConvexError({ message: "Invitation not found" });
    }

    // Get organization details
    const organization = await ctx.runQuery(api.organizer.invitation.getOrganizationById, {
      organizationId: invitation.organizationId,
    });

    // Get inviter details
    const inviter = await ctx.runQuery(api.organizer.invitation.getInviterById, {
      userId: invitation.inviterUserId,
    });

    const appUrl = process.env.APP_URL || "http://localhost:3000";
    const inviteUrl = `${appUrl}/invite/${invitation.token}`;

    // Import email utilities
    const { getInvitationEmail } = await import("../../src/lib/email-templates/organizer-invitation-email");
    const { sendEmail } = await import("../common/email");

    const result = await sendEmail({
      to: invitation.email,
      subject: `You've been invited to join ${organization?.name || "Evaly"}`,
      htmlBody: getInvitationEmail({
        organizationName: organization?.name || "an organization",
        inviterName: inviter?.name || "Someone",
        recipientEmail: invitation.email,
        inviteUrl,
      }),
    });

    return result;
  },
});

/**
 * Helper query to get invitation by ID (used by sendInvitationEmail action)
 */
export const getInvitationById = query({
  args: {
    invitationId: v.id("organizationInvitation"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.invitationId);
  },
});

/**
 * Helper query to get organization by ID (used by sendInvitationEmail action)
 */
export const getOrganizationById = query({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    const org = await ctx.db.get(args.organizationId);
    if (!org || org.deletedAt) {
      return null;
    }
    return org;
  },
});

/**
 * Helper query to get inviter user details (used by sendInvitationEmail action)
 */
export const getInviterById = query({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    return user ? { name: user.name, email: user.email } : null;
  },
});
