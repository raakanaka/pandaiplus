import { ConvexError, v } from "convex/values";
import { mutation, query, type QueryCtx } from "../_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { type Id } from "../_generated/dataModel";

// Helper function to check user group ownership
export async function checkUserGroupOwnership(
  ctx: QueryCtx,
  userGroupId: Id<"userGroup">
) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    return {
      isOwner: false,
      userGroup: null,
    };
  }

  const user = await ctx.db.get(userId);
  if (!user) {
    return {
      isOwner: false,
      userGroup: null,
    };
  }

  const userGroup = await ctx.db.get(userGroupId);
  if (!userGroup || userGroup.deletedAt) {
    return {
      isOwner: false,
      userGroup: null,
    };
  }

  const organizationId = user.selectedOrganizationId;
  if (!organizationId) {
    return {
      isOwner: false,
      userGroup: null,
    };
  }

  if (userGroup.organizationId !== organizationId) {
    return {
      isOwner: false,
      userGroup: null,
    };
  }

  return {
    isOwner: true,
    userGroup,
  };
}

// Query: Get all user groups for the current organization
export const getUserGroups = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return [];
    }

    const user = await ctx.db.get(userId);
    if (!user) {
      return [];
    }

    const organizationId = user.selectedOrganizationId;
    if (!organizationId) {
      return [];
    }

    const groups = await ctx.db
      .query("userGroup")
      .withIndex("by_organization_id", (q) =>
        q.eq("organizationId", organizationId)
      )
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .order("desc")
      .collect();

    // Get member counts for each group
    const groupsWithCounts = await Promise.all(
      groups.map(async (group) => {
        const members = await ctx.db
          .query("userGroupMember")
          .withIndex("by_user_group_id", (q) => q.eq("userGroupId", group._id))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .collect();

        return {
          ...group,
          memberCount: members.length,
        };
      })
    );

    return groupsWithCounts;
  },
});

// Query: Get a single user group by ID with members
export const getUserGroupById = query({
  args: {
    userGroupId: v.id("userGroup"),
  },
  handler: async (ctx, args) => {
    const { isOwner, userGroup } = await checkUserGroupOwnership(
      ctx,
      args.userGroupId
    );

    if (!isOwner || !userGroup) {
      return null;
    }

    // Get all members for this group
    const members = await ctx.db
      .query("userGroupMember")
      .withIndex("by_user_group_id", (q) =>
        q.eq("userGroupId", args.userGroupId)
      )
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    return {
      ...userGroup,
      members: members.map((m) => m.email),
    };
  },
});

// Mutation: Create a new user group
export const createUserGroup = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    members: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    const user = await ctx.db.get(userId);
    if (!user) {
      throw new ConvexError({ message: "User not found" });
    }

    const organizationId = user.selectedOrganizationId;
    const organizerId = user.selectedOrganizerId;
    if (!organizationId || !organizerId) {
      throw new ConvexError({
        message: "Organization or organizer not found",
      });
    }

    // Validate that at least one member is provided
    if (args.members.length === 0) {
      throw new ConvexError({
        message: "At least one member is required",
      });
    }

    // Validate that name is not empty
    if (!args.name.trim()) {
      throw new ConvexError({
        message: "Group name is required",
      });
    }

    // Create the user group
    const userGroupId = await ctx.db.insert("userGroup", {
      name: args.name.trim(),
      description: args.description?.trim(),
      organizationId,
      createdByOrganizerId: organizerId,
    });

    // Bulk insert members
    await Promise.all(
      args.members.map((email) =>
        ctx.db.insert("userGroupMember", {
          userGroupId,
          email: email.toLowerCase().trim(),
        })
      )
    );

    return userGroupId;
  },
});

// Mutation: Update an existing user group
export const updateUserGroup = mutation({
  args: {
    userGroupId: v.id("userGroup"),
    name: v.string(),
    description: v.optional(v.string()),
    members: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const { isOwner, userGroup } = await checkUserGroupOwnership(
      ctx,
      args.userGroupId
    );

    if (!isOwner || !userGroup) {
      throw new ConvexError({
        message: "You are not allowed to update this user group",
      });
    }

    // Validate that at least one member is provided
    if (args.members.length === 0) {
      throw new ConvexError({
        message: "At least one member is required",
      });
    }

    // Validate that name is not empty
    if (!args.name.trim()) {
      throw new ConvexError({
        message: "Group name is required",
      });
    }

    // Update the user group info
    await ctx.db.patch(args.userGroupId, {
      name: args.name.trim(),
      description: args.description?.trim(),
    });

    // Get ALL members (including soft-deleted) for this group
    const allExistingMembers = await ctx.db
      .query("userGroupMember")
      .withIndex("by_user_group_id", (q) =>
        q.eq("userGroupId", args.userGroupId)
      )
      .collect();

    // Create a map of existing members by email for quick lookup
    const existingMemberMap = new Map(
      allExistingMembers.map((m) => [m.email, m])
    );

    // Normalize the new member emails
    const normalizedEmails = args.members.map((email) =>
      email.toLowerCase().trim()
    );
    const newEmailSet = new Set(normalizedEmails);

    // Soft delete members that are no longer in the list
    const membersToDelete = allExistingMembers.filter(
      (member) => !newEmailSet.has(member.email) && !member.deletedAt
    );
    await Promise.all(
      membersToDelete.map((member) =>
        ctx.db.patch(member._id, { deletedAt: Date.now() })
      )
    );

    // Restore or insert members
    await Promise.all(
      normalizedEmails.map(async (email) => {
        const existing = existingMemberMap.get(email);
        if (existing) {
          // If member exists (even if soft-deleted), restore it
          if (existing.deletedAt) {
            await ctx.db.patch(existing._id, { deletedAt: undefined });
          }
          // If already active, do nothing
        } else {
          // Insert new member
          await ctx.db.insert("userGroupMember", {
            userGroupId: args.userGroupId,
            email,
          });
        }
      })
    );

    return args.userGroupId;
  },
});

// Mutation: Add a single member to a user group
export const addMemberToUserGroup = mutation({
  args: {
    userGroupId: v.id("userGroup"),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const { isOwner, userGroup } = await checkUserGroupOwnership(
      ctx,
      args.userGroupId
    );

    if (!isOwner || !userGroup) {
      throw new ConvexError({
        message: "You are not allowed to modify this user group",
      });
    }

    const normalizedEmail = args.email.toLowerCase().trim();

    // Check if member already exists (including soft-deleted)
    const existingMember = await ctx.db
      .query("userGroupMember")
      .withIndex("by_user_group_id", (q) =>
        q.eq("userGroupId", args.userGroupId)
      )
      .filter((q) => q.eq(q.field("email"), normalizedEmail))
      .first();

    if (existingMember) {
      if (existingMember.deletedAt) {
        // Restore soft-deleted member
        await ctx.db.patch(existingMember._id, { deletedAt: undefined });
        return { restored: true, memberId: existingMember._id };
      } else {
        // Member already exists and is active
        throw new ConvexError({
          message: "This email is already in the group",
        });
      }
    }

    // Insert new member
    const memberId = await ctx.db.insert("userGroupMember", {
      userGroupId: args.userGroupId,
      email: normalizedEmail,
    });

    return { restored: false, memberId };
  },
});

// Mutation: Add multiple members to a user group
export const addMembersToUserGroup = mutation({
  args: {
    userGroupId: v.id("userGroup"),
    emails: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const { isOwner, userGroup } = await checkUserGroupOwnership(
      ctx,
      args.userGroupId
    );

    if (!isOwner || !userGroup) {
      throw new ConvexError({
        message: "You are not allowed to modify this user group",
      });
    }

    const results = await Promise.all(
      args.emails.map(async (email) => {
        const normalizedEmail = email.toLowerCase().trim();

        // Check if member already exists (including soft-deleted)
        const existingMember = await ctx.db
          .query("userGroupMember")
          .withIndex("by_user_group_id", (q) =>
            q.eq("userGroupId", args.userGroupId)
          )
          .filter((q) => q.eq(q.field("email"), normalizedEmail))
          .first();

        if (existingMember) {
          if (existingMember.deletedAt) {
            // Restore soft-deleted member
            await ctx.db.patch(existingMember._id, { deletedAt: undefined });
            return { email: normalizedEmail, status: "restored" as const };
          } else {
            // Member already exists and is active
            return { email: normalizedEmail, status: "duplicate" as const };
          }
        }

        // Insert new member
        await ctx.db.insert("userGroupMember", {
          userGroupId: args.userGroupId,
          email: normalizedEmail,
        });

        return { email: normalizedEmail, status: "added" as const };
      })
    );

    return results;
  },
});

// Mutation: Remove a member from a user group (soft delete)
export const removeMemberFromUserGroup = mutation({
  args: {
    userGroupId: v.id("userGroup"),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const { isOwner, userGroup } = await checkUserGroupOwnership(
      ctx,
      args.userGroupId
    );

    if (!isOwner || !userGroup) {
      throw new ConvexError({
        message: "You are not allowed to modify this user group",
      });
    }

    const normalizedEmail = args.email.toLowerCase().trim();

    // Find the active member
    const member = await ctx.db
      .query("userGroupMember")
      .withIndex("by_user_group_id", (q) =>
        q.eq("userGroupId", args.userGroupId)
      )
      .filter((q) => q.eq(q.field("email"), normalizedEmail))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .first();

    if (!member) {
      throw new ConvexError({
        message: "Member not found in this group",
      });
    }

    // Soft delete the member
    await ctx.db.patch(member._id, { deletedAt: Date.now() });

    return member._id;
  },
});

// Mutation: Update a member's email
export const updateMemberEmail = mutation({
  args: {
    userGroupId: v.id("userGroup"),
    oldEmail: v.string(),
    newEmail: v.string(),
  },
  handler: async (ctx, args) => {
    const { isOwner, userGroup } = await checkUserGroupOwnership(
      ctx,
      args.userGroupId
    );

    if (!isOwner || !userGroup) {
      throw new ConvexError({
        message: "You are not allowed to modify this user group",
      });
    }

    const normalizedOldEmail = args.oldEmail.toLowerCase().trim();
    const normalizedNewEmail = args.newEmail.toLowerCase().trim();

    // Find the member to update
    const member = await ctx.db
      .query("userGroupMember")
      .withIndex("by_user_group_id", (q) =>
        q.eq("userGroupId", args.userGroupId)
      )
      .filter((q) => q.eq(q.field("email"), normalizedOldEmail))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .first();

    if (!member) {
      throw new ConvexError({
        message: "Member not found in this group",
      });
    }

    // Check if new email already exists
    const existingWithNewEmail = await ctx.db
      .query("userGroupMember")
      .withIndex("by_user_group_id", (q) =>
        q.eq("userGroupId", args.userGroupId)
      )
      .filter((q) => q.eq(q.field("email"), normalizedNewEmail))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .first();

    if (existingWithNewEmail) {
      throw new ConvexError({
        message: "This email already exists in the group",
      });
    }

    // Update the email
    await ctx.db.patch(member._id, { email: normalizedNewEmail });

    return member._id;
  },
});

// Mutation: Delete a user group (soft delete)
export const deleteUserGroup = mutation({
  args: {
    userGroupId: v.id("userGroup"),
  },
  handler: async (ctx, args) => {
    const { isOwner, userGroup } = await checkUserGroupOwnership(
      ctx,
      args.userGroupId
    );

    if (!isOwner || !userGroup) {
      throw new ConvexError({
        message: "You are not allowed to delete this user group",
      });
    }

    // Soft delete the user group
    await ctx.db.patch(args.userGroupId, {
      deletedAt: Date.now(),
    });

    // Soft delete all members
    const members = await ctx.db
      .query("userGroupMember")
      .withIndex("by_user_group_id", (q) =>
        q.eq("userGroupId", args.userGroupId)
      )
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    await Promise.all(
      members.map((member) =>
        ctx.db.patch(member._id, { deletedAt: Date.now() })
      )
    );

    return args.userGroupId;
  },
});
