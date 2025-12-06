import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "../_generated/server";
import { ConvexError, v } from "convex/values";
import { r2, keyToPublicUrl, publicUrlToKey } from "../common/storage";

/**
 * Get all organizations the current user belongs to
 */
export const getUserOrganizations = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    // Get all organizer records for this user (excluding soft-deleted)
    const organizerRecords = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Fetch organization details for each
    const organizations = await Promise.all(
      organizerRecords.map(async (organizer) => {
        const org = await ctx.db.get(organizer.organizationId);
        if (!org || org.deletedAt) {
          return null;
        }

        // Image is already stored as public URL in database
        return {
          ...org,
          image: org.image,
          role: organizer.level,
          organizerId: organizer._id,
        };
      })
    );

    // Filter out null values
    return organizations.filter((org) => org !== null);
  },
});

/**
 * Get all members of a specific organization
 */
export const getOrganizationMembers = query({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Verify user is a member of this organization
    const userOrganizer = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.eq(q.field("organizationId"), args.organizationId),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .first();

    if (!userOrganizer) {
      throw new ConvexError({ message: "Not authorized to view this organization's members" });
    }

    // Get all members of this organization
    const organizerRecords = await ctx.db
      .query("organizer")
      .withIndex("by_organization_id", (q) => q.eq("organizationId", args.organizationId))
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Fetch user details for each member
    const members = await Promise.all(
      organizerRecords.map(async (organizer) => {
        const user = await ctx.db.get(organizer.userId);
        if (!user) {
          return null;
        }

        // Image is already stored as public URL in database
        return {
          organizerId: organizer._id,
          userId: user._id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: organizer.level,
          joinedAt: organizer._creationTime,
        };
      })
    );

    // Filter out null values and sort by role (owners first) then by join date
    return members
      .filter((member) => member !== null)
      .sort((a, b) => {
        if (a.role === "owner" && b.role !== "owner") return -1;
        if (a.role !== "owner" && b.role === "owner") return 1;
        return a.joinedAt - b.joinedAt;
      });
  },
});

/**
 * Switch the user's currently selected organization
 */
export const switchOrganization = mutation({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Verify user is a member of this organization
    const organizer = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.eq(q.field("organizationId"), args.organizationId),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .first();

    if (!organizer) {
      throw new ConvexError({ message: "Not a member of this organization" });
    }

    // Update user's selected organization
    await ctx.db.patch(userId, {
      selectedOrganizationId: args.organizationId,
      selectedOrganizerId: organizer._id,
    });

    return {
      success: true,
      organizationId: args.organizationId,
    };
  },
});

/**
 * Create a new organization
 * Free users can have up to 2 organizations. Pro/Max users can create unlimited.
 * User becomes owner and is auto-switched to the new organization.
 */
export const createOrganization = mutation({
  args: {
    name: v.string(),
    type: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Count user's existing organizations
    const userOrgs = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    // Check if user has any Pro/Max org
    let hasPaidOrg = false;
    for (const org of userOrgs) {
      const plan = await ctx.db
        .query("organizationPlan")
        .withIndex("by_organization", (q) =>
          q.eq("organizationId", org.organizationId)
        )
        .first();
      if (plan && (plan.plan === "pro" || plan.plan === "max")) {
        hasPaidOrg = true;
        break;
      }
    }

    // Limit: max 2 orgs for free users
    if (userOrgs.length >= 2 && !hasPaidOrg) {
      throw new ConvexError({
        message:
          "Free users can have up to 2 organizations. Upgrade any organization to Pro to create more.",
        display: "dialog",
        title: "Organization Limit",
        action: "Upgrade",
        redirect: "/app/settings?tab=billing",
      });
    }

    // Create organization
    const organizationId = await ctx.db.insert("organization", {
      name: args.name,
      type: args.type,
    });

    // Create organizer record (user becomes owner)
    const organizerId = await ctx.db.insert("organizer", {
      userId,
      organizationId,
      level: "owner",
    });

    // Switch to new organization
    await ctx.db.patch(userId, {
      selectedOrganizationId: organizationId,
      selectedOrganizerId: organizerId,
    });

    return { organizationId, organizerId };
  },
});

/**
 * Update organization details (owner only)
 */
export const updateOrganization = mutation({
  args: {
    organizationId: v.id("organization"),
    name: v.optional(v.string()),
    type: v.optional(v.string()),
    image: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Verify user is an owner of this organization
    const organizer = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.eq(q.field("organizationId"), args.organizationId),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .first();

    if (!organizer || organizer.level !== "owner") {
      throw new ConvexError({ message: "Only organization owners can update organization details" });
    }

    // Build update object with only provided fields
    const updateData: Record<string, string | undefined> = {};
    if (args.name !== undefined) updateData.name = args.name;
    if (args.type !== undefined) updateData.type = args.type;
    if (args.image !== undefined) updateData.image = args.image;

    await ctx.db.patch(args.organizationId, updateData);

    return {
      success: true,
    };
  },
});

/**
 * Remove a member from the organization (soft delete)
 */
export const removeOrganizationMember = mutation({
  args: {
    organizerId: v.id("organizer"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Get the organizer record being removed
    const targetOrganizer = await ctx.db.get(args.organizerId);
    if (!targetOrganizer || targetOrganizer.deletedAt) {
      throw new ConvexError({ message: "Member not found" });
    }

    // Verify the current user is an owner of the same organization
    const currentUserOrganizer = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.eq(q.field("organizationId"), targetOrganizer.organizationId),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .first();

    if (!currentUserOrganizer || currentUserOrganizer.level !== "owner") {
      throw new ConvexError({ message: "Only organization owners can remove members" });
    }

    // Prevent removing yourself
    if (targetOrganizer.userId === userId) {
      throw new ConvexError({ message: "Cannot remove yourself from the organization" });
    }

    // Count remaining owners
    const owners = await ctx.db
      .query("organizer")
      .withIndex("by_organization_id", (q) => q.eq("organizationId", targetOrganizer.organizationId))
      .filter((q) =>
        q.and(
          q.eq(q.field("level"), "owner"),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .collect();

    // Prevent removing the last owner
    if (targetOrganizer.level === "owner" && owners.length <= 1) {
      throw new ConvexError({ message: "Cannot remove the last owner of the organization" });
    }

    // Soft delete the organizer record
    await ctx.db.patch(args.organizerId, {
      deletedAt: Date.now(),
    });

    // If the removed user had this org selected, switch to another org or clear
    const targetUser = await ctx.db.get(targetOrganizer.userId);
    if (targetUser?.selectedOrganizerId === args.organizerId) {
      // Find another organization for this user
      const otherOrganizer = await ctx.db
        .query("organizer")
        .withIndex("by_user_id", (q) => q.eq("userId", targetOrganizer.userId))
        .filter((q) => q.eq(q.field("deletedAt"), undefined))
        .first();

      await ctx.db.patch(targetOrganizer.userId, {
        selectedOrganizationId: otherOrganizer?.organizationId,
        selectedOrganizerId: otherOrganizer?._id,
      });
    }

    return {
      success: true,
    };
  },
});

/**
 * Update a member's role in the organization
 */
export const updateMemberRole = mutation({
  args: {
    organizerId: v.id("organizer"),
    newRole: v.union(v.literal("owner"), v.literal("admin")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Get the organizer record being updated
    const targetOrganizer = await ctx.db.get(args.organizerId);
    if (!targetOrganizer || targetOrganizer.deletedAt) {
      throw new ConvexError({ message: "Member not found" });
    }

    // Verify the current user is an owner of the same organization
    const currentUserOrganizer = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.eq(q.field("organizationId"), targetOrganizer.organizationId),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .first();

    if (!currentUserOrganizer || currentUserOrganizer.level !== "owner") {
      throw new ConvexError({ message: "Only organization owners can update member roles" });
    }

    // Prevent changing your own role
    if (targetOrganizer.userId === userId) {
      throw new ConvexError({ message: "Cannot change your own role" });
    }

    // If demoting from owner, ensure there's at least one other owner
    if (targetOrganizer.level === "owner" && args.newRole !== "owner") {
      const owners = await ctx.db
        .query("organizer")
        .withIndex("by_organization_id", (q) => q.eq("organizationId", targetOrganizer.organizationId))
        .filter((q) =>
          q.and(
            q.eq(q.field("level"), "owner"),
            q.eq(q.field("deletedAt"), undefined)
          )
        )
        .collect();

      if (owners.length <= 1) {
        throw new ConvexError({ message: "Cannot demote the last owner of the organization" });
      }
    }

    // Update the role
    await ctx.db.patch(args.organizerId, {
      level: args.newRole,
    });

    return {
      success: true,
    };
  },
});

/**
 * Generate an upload URL for organization logo
 */
export const generateOrganizationLogoUploadUrl = mutation({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Verify user is an owner of this organization
    const organizer = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.eq(q.field("organizationId"), args.organizationId),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .first();

    if (!organizer || organizer.level !== "owner") {
      throw new ConvexError({
        message: "Only organization owners can upload organization logo"
      });
    }

    // Generate R2 upload URL
    const key = `organization-logos/${args.organizationId}-${Date.now()}`;
    const result = await r2.generateUploadUrl(key);

    // Convert key to public URL for storage in database
    const publicUrl = keyToPublicUrl(result.key);

    return {
      uploadUrl: result.url,
      key: result.key,
      publicUrl,
    };
  },
});

/**
 * Update organization image metadata after successful upload
 */
export const syncOrganizationLogoMetadata = mutation({
  args: {
    organizationId: v.id("organization"),
    publicUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Verify user is an owner of this organization
    const organizer = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.eq(q.field("organizationId"), args.organizationId),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .first();

    if (!organizer || organizer.level !== "owner") {
      throw new ConvexError({
        message: "Only organization owners can update organization logo"
      });
    }

    // Get organization to check for existing image
    const organization = await ctx.db.get(args.organizationId);
    if (!organization) {
      throw new ConvexError({ message: "Organization not found" });
    }

    const oldImageUrl = organization.image;

    // Update organization with new public URL
    await ctx.db.patch(args.organizationId, {
      image: args.publicUrl,
    });

    // Delete old image from R2 if it exists
    if (oldImageUrl && oldImageUrl !== args.publicUrl) {
      try {
        // Convert public URL to key for deletion
        const oldKey = publicUrlToKey(oldImageUrl);
        if (oldKey) {
          await r2.deleteObject(ctx, oldKey);
        }
      } catch (error) {
        console.error("Failed to delete old logo:", error);
        // Don't fail the upload if deletion fails
      }
    }

    return {
      success: true,
    };
  },
});

/**
 * Leave an organization (soft delete own organizer record)
 */
export const leaveOrganization = mutation({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Get the user's organizer record for this organization
    const organizer = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.eq(q.field("organizationId"), args.organizationId),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .first();

    if (!organizer) {
      throw new ConvexError({ message: "Not a member of this organization" });
    }

    // If user is owner, check if there are other owners
    if (organizer.level === "owner") {
      const owners = await ctx.db
        .query("organizer")
        .withIndex("by_organization_id", (q) => q.eq("organizationId", args.organizationId))
        .filter((q) =>
          q.and(
            q.eq(q.field("level"), "owner"),
            q.eq(q.field("deletedAt"), undefined)
          )
        )
        .collect();

      if (owners.length <= 1) {
        throw new ConvexError({
          message: "Cannot leave: you are the last owner. Please transfer ownership to another member first."
        });
      }
    }

    // Soft delete the organizer record
    await ctx.db.patch(organizer._id, {
      deletedAt: Date.now(),
    });

    // Switch to another organization if this was the selected one
    const user = await ctx.db.get(userId);
    if (user?.selectedOrganizationId === args.organizationId) {
      const otherOrganizer = await ctx.db
        .query("organizer")
        .withIndex("by_user_id", (q) => q.eq("userId", userId))
        .filter((q) => q.eq(q.field("deletedAt"), undefined))
        .first();

      await ctx.db.patch(userId, {
        selectedOrganizationId: otherOrganizer?.organizationId,
        selectedOrganizerId: otherOrganizer?._id,
      });
    }

    return {
      success: true,
    };
  },
});

/**
 * Delete an organization (soft delete - owner only)
 * This will soft delete the organization and all associated organizer records
 */
export const deleteOrganization = mutation({
  args: {
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Get the user's organizer record for this organization
    const organizer = await ctx.db
      .query("organizer")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.eq(q.field("organizationId"), args.organizationId),
          q.eq(q.field("deletedAt"), undefined)
        )
      )
      .first();

    if (!organizer) {
      throw new ConvexError({ message: "Not a member of this organization" });
    }

    // Only owners can delete the organization
    if (organizer.level !== "owner") {
      throw new ConvexError({ message: "Only organization owners can delete the organization" });
    }

    const now = Date.now();

    // Soft delete the organization
    await ctx.db.patch(args.organizationId, {
      deletedAt: now,
    });

    // Soft delete all organizer records for this organization
    const allOrganizers = await ctx.db
      .query("organizer")
      .withIndex("by_organization_id", (q) => q.eq("organizationId", args.organizationId))
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    for (const org of allOrganizers) {
      await ctx.db.patch(org._id, {
        deletedAt: now,
      });

      // If this user had this org selected, switch to another
      const memberUser = await ctx.db.get(org.userId);
      if (memberUser?.selectedOrganizationId === args.organizationId) {
        const otherOrganizer = await ctx.db
          .query("organizer")
          .withIndex("by_user_id", (q) => q.eq("userId", org.userId))
          .filter((q) => q.eq(q.field("deletedAt"), undefined))
          .first();

        await ctx.db.patch(org.userId, {
          selectedOrganizationId: otherOrganizer?.organizationId,
          selectedOrganizerId: otherOrganizer?._id,
        });
      }
    }

    return {
      success: true,
    };
  },
});
