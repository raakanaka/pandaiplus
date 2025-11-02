import { getAuthUserId } from "@convex-dev/auth/server";
import { type QueryCtx, type MutationCtx } from "../_generated/server";
import { type Id } from "../_generated/dataModel";
import { ConvexError } from "convex/values";

/**
 * Check if the current user is a member of the specified organization
 */
export async function isOrganizationMember(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organization">
): Promise<boolean> {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    return false;
  }

  const organizer = await ctx.db
    .query("organizer")
    .withIndex("by_user_id", (q) => q.eq("userId", userId))
    .filter((q) =>
      q.and(
        q.eq(q.field("organizationId"), organizationId),
        q.eq(q.field("deletedAt"), undefined)
      )
    )
    .first();

  return organizer !== null;
}

/**
 * Check if the current user is an owner of the specified organization
 */
export async function isOrganizationOwner(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organization">
): Promise<boolean> {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    return false;
  }

  const organizer = await ctx.db
    .query("organizer")
    .withIndex("by_user_id", (q) => q.eq("userId", userId))
    .filter((q) =>
      q.and(
        q.eq(q.field("organizationId"), organizationId),
        q.eq(q.field("level"), "owner"),
        q.eq(q.field("deletedAt"), undefined)
      )
    )
    .first();

  return organizer !== null;
}

/**
 * Check if the current user is an owner or admin of the specified organization
 */
export async function canManageOrganization(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organization">
): Promise<boolean> {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    return false;
  }

  const organizer = await ctx.db
    .query("organizer")
    .withIndex("by_user_id", (q) => q.eq("userId", userId))
    .filter((q) =>
      q.and(
        q.eq(q.field("organizationId"), organizationId),
        q.eq(q.field("deletedAt"), undefined)
      )
    )
    .first();

  return organizer !== null && (organizer.level === "owner" || organizer.level === "admin");
}

/**
 * Check if the current user can invite members to the specified organization
 * Currently both owners and admins can invite
 */
export async function canInviteMembers(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organization">
): Promise<boolean> {
  return canManageOrganization(ctx, organizationId);
}

/**
 * Check if the current user can manage members (remove, change roles)
 * Only owners can manage members
 */
export async function canManageMembers(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organization">
): Promise<boolean> {
  return isOrganizationOwner(ctx, organizationId);
}

/**
 * Get the current user's organization context
 * Returns the selected organization and organizer record
 */
export async function getCurrentOrganizationContext(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    return null;
  }

  const user = await ctx.db.get(userId);
  if (!user?.selectedOrganizationId || !user?.selectedOrganizerId) {
    return null;
  }

  const organization = await ctx.db.get(user.selectedOrganizationId);
  const organizer = await ctx.db.get(user.selectedOrganizerId);

  if (!organization || organization.deletedAt || !organizer || organizer.deletedAt) {
    return null;
  }

  return {
    userId,
    organizationId: organization._id,
    organizerId: organizer._id,
    role: organizer.level,
    organization,
    organizer,
  };
}

/**
 * Require the user to be authenticated
 * Throws an error if not authenticated
 */
export async function requireAuth(ctx: QueryCtx | MutationCtx): Promise<Id<"users">> {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new ConvexError({ message: "Not authenticated" });
  }
  return userId;
}

/**
 * Require the user to be a member of the specified organization
 * Throws an error if not a member
 */
export async function requireOrganizationMember(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organization">
): Promise<void> {
  const isMember = await isOrganizationMember(ctx, organizationId);
  if (!isMember) {
    throw new ConvexError({ message: "Not a member of this organization" });
  }
}

/**
 * Require the user to be an owner of the specified organization
 * Throws an error if not an owner
 */
export async function requireOrganizationOwner(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organization">
): Promise<void> {
  const isOwner = await isOrganizationOwner(ctx, organizationId);
  if (!isOwner) {
    throw new ConvexError({ message: "Only organization owners can perform this action" });
  }
}

/**
 * Require the user to be able to manage the organization (owner or admin)
 * Throws an error if not authorized
 */
export async function requireCanManageOrganization(
  ctx: QueryCtx | MutationCtx,
  organizationId: Id<"organization">
): Promise<void> {
  const canManage = await canManageOrganization(ctx, organizationId);
  if (!canManage) {
    throw new ConvexError({ message: "Only organization owners and admins can perform this action" });
  }
}
