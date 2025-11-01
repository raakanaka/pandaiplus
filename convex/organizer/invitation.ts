import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query, action } from "../_generated/server";
import { ConvexError, v } from "convex/values";
import { api } from "../_generated/api";
import { requireAuth, requireCanManageOrganization } from "../common/permissions";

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
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
    const invitationId = await ctx.db.insert("organizationInvitation", {
      organizationId: args.organizationId,
      inviterUserId: userId,
      email: args.email.toLowerCase(),
      role: args.role,
      token,
      status: "pending",
      createdAt: Date.now(),
      expiresAt,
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
      throw new Error("User email not found");
    }

    // Get invitation
    const invitation = await ctx.db
      .query("organizationInvitation")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();

    if (!invitation) {
      throw new Error("Invitation not found");
    }

    // Validate invitation
    if (invitation.status !== "pending") {
      throw new Error(`Invitation has already been ${invitation.status}`);
    }

    if (invitation.expiresAt < Date.now()) {
      // Mark as expired
      await ctx.db.patch(invitation._id, { status: "expired" });
      throw new Error("Invitation has expired");
    }

    if (invitation.email.toLowerCase() !== user.email.toLowerCase()) {
      throw new Error("This invitation was sent to a different email address");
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
      throw new Error("You are already a member of this organization");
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
      throw new Error("Invitation not found");
    }

    await requireCanManageOrganization(ctx, invitation.organizationId);

    if (invitation.status !== "pending") {
      throw new Error("Can only revoke pending invitations");
    }

    await ctx.db.patch(args.invitationId, { status: "revoked" });

    return {
      success: true,
    };
  },
});

/**
 * Resend an invitation (updates expiry and returns new token if needed)
 */
export const resendInvitation = mutation({
  args: {
    invitationId: v.id("organizationInvitation"),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);

    const invitation = await ctx.db.get(args.invitationId);
    if (!invitation) {
      throw new Error("Invitation not found");
    }

    await requireCanManageOrganization(ctx, invitation.organizationId);

    if (invitation.status !== "pending") {
      throw new Error("Can only resend pending invitations");
    }

    // Extend expiry by 7 days from now
    const newExpiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;

    await ctx.db.patch(args.invitationId, {
      expiresAt: newExpiresAt,
      createdAt: Date.now(), // Update created time to reflect resend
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
 * Send invitation email (action)
 * This is an action that can be called after creating an invitation
 * to send the actual email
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
      throw new Error("Invitation not found");
    }

    // Get organization details
    const organization = await ctx.runQuery(api.organizer.invitation.getOrganizationById, {
      organizationId: invitation.organizationId,
    });

    // TODO: Integrate with email service (Resend, SendGrid, etc.)
    // For now, just log the invitation details
    console.log("Send invitation email:", {
      to: invitation.email,
      organizationName: organization?.name,
      role: invitation.role,
      inviteUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/invite/${invitation.token}`,
    });

    // In a real implementation, you would call the email service here:
    // await fetch("https://api.resend.com/emails", {
    //   method: "POST",
    //   headers: {
    //     "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
    //     "Content-Type": "application/json",
    //   },
    //   body: JSON.stringify({
    //     from: "noreply@yourapp.com",
    //     to: invitation.email,
    //     subject: `You've been invited to join ${organization.name}`,
    //     html: `...email template...`,
    //   }),
    // });

    return {
      success: true,
    };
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
