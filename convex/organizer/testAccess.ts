import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { checkTestOwnership } from "./test";
import { validateSectionDurationsAgainstTestWindow } from "./testSection";

// ============================================================================
// QUERIES
// ============================================================================

/**
 * Get access control settings for a test
 */
export const getAccessSettings = query({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    return {
      access: test.access,
      password: test.password,
      allowedEmailDomains: test.allowedEmailDomains ?? [],
      allowedIpAddresses: test.allowedIpAddresses ?? [],
      scheduledStartAt: test.scheduledStartAt,
      scheduledEndAt: test.scheduledEndAt,
    };
  },
});

/**
 * Get all individual participants (emails) for a test
 */
export const getTestParticipants = query({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const { isOwner } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    const participants = await ctx.db
      .query("testParticipant")
      .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .order("desc")
      .collect();

    return participants;
  },
});

/**
 * Get all participant groups for a test with member counts
 */
export const getTestParticipantGroups = query({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const { isOwner } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    const participantGroups = await ctx.db
      .query("testParticipantGroup")
      .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Fetch group details for each participant group
    const groupsWithDetails = await Promise.all(
      participantGroups.map(async (pg) => {
        const group = await ctx.db.get(pg.userGroupId);
        if (!group || group.deletedAt) {
          return null;
        }

        // Get member count
        const memberCount = await ctx.db
          .query("userGroupMember")
          .withIndex("by_user_group_id", (q) => q.eq("userGroupId", pg.userGroupId))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .collect();

        return {
          id: pg._id,
          groupId: pg.userGroupId,
          name: group.name,
          members: memberCount.length,
          addedAt: pg.addedAt,
        };
      })
    );

    // Filter out null values (deleted groups)
    return groupsWithDetails.filter((g) => g !== null);
  },
});

// ============================================================================
// MUTATIONS
// ============================================================================

/**
 * Update access control settings (password, email domains, IP whitelist, scheduling)
 */
export const updateAccessSettings = mutation({
  args: {
    testId: v.id("test"),
    access: v.optional(v.union(v.literal("public"), v.literal("private"))),
    password: v.optional(v.union(v.string(), v.null())),
    allowedEmailDomains: v.optional(v.array(v.string())),
    allowedIpAddresses: v.optional(v.array(v.string())),
    scheduledStartAt: v.optional(v.union(v.number(), v.null())),
    scheduledEndAt: v.optional(v.union(v.number(), v.null())),
  },
  handler: async (ctx, args) => {
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    const updates: any = {};

    if (args.access !== undefined) {
      updates.access = args.access;
    }

    if (args.password !== undefined) {
      updates.password = args.password === null ? undefined : args.password;
    }

    if (args.allowedEmailDomains !== undefined) {
      updates.allowedEmailDomains = args.allowedEmailDomains.length > 0
        ? args.allowedEmailDomains
        : undefined;
    }

    if (args.allowedIpAddresses !== undefined) {
      updates.allowedIpAddresses = args.allowedIpAddresses.length > 0
        ? args.allowedIpAddresses
        : undefined;
    }

    if (args.scheduledStartAt !== undefined) {
      updates.scheduledStartAt = args.scheduledStartAt === null ? undefined : args.scheduledStartAt;
    }

    if (args.scheduledEndAt !== undefined) {
      updates.scheduledEndAt = args.scheduledEndAt === null ? undefined : args.scheduledEndAt;
    }

    // Validate that section durations fit within new test schedule window (if both start and end times are set)
    const finalStartAt = updates.scheduledStartAt !== undefined ? updates.scheduledStartAt : test.scheduledStartAt;
    const finalEndAt = updates.scheduledEndAt !== undefined ? updates.scheduledEndAt : test.scheduledEndAt;

    if (finalStartAt && finalEndAt) {
      const testWindowMinutes = Math.floor((finalEndAt - finalStartAt) / (1000 * 60));

      // Get all sections to check their durations
      const allSections = await ctx.db
        .query("testSection")
        .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect();

      const totalSectionDuration = allSections.reduce((sum, s) => sum + (s.duration || 0), 0);

      if (totalSectionDuration > 0 && totalSectionDuration > testWindowMinutes) {
        throw new ConvexError({
          message: `Cannot update schedule: Total section duration (${totalSectionDuration} min) exceeds test window (${testWindowMinutes} min). Please adjust section durations or extend the test schedule.`
        });
      }
    }

    await ctx.db.patch(args.testId, updates);

    return { success: true };
  },
});

/**
 * Add a single participant to the test
 */
export const addParticipant = mutation({
  args: {
    testId: v.id("test"),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const { isOwner } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(args.email)) {
      throw new ConvexError({ message: "Invalid email format" });
    }

    // Check if participant already exists (including soft-deleted)
    const existing = await ctx.db
      .query("testParticipant")
      .withIndex("by_test_id_email", (q) =>
        q.eq("testId", args.testId).eq("email", args.email)
      )
      .first();

    if (existing) {
      // If soft-deleted, restore it
      if (existing.deletedAt && existing.deletedAt > 0) {
        await ctx.db.patch(existing._id, {
          deletedAt: undefined,
          addedAt: Date.now(),
        });
        return { id: existing._id };
      }
      throw new ConvexError({ message: "Participant already exists" });
    }

    const id = await ctx.db.insert("testParticipant", {
      testId: args.testId,
      email: args.email,
      addedAt: Date.now(),
    });

    return { id };
  },
});

/**
 * Add multiple participants in bulk
 */
export const addParticipants = mutation({
  args: {
    testId: v.id("test"),
    emails: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const { isOwner } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const results = [];

    for (const email of args.emails) {
      // Validate email format
      if (!emailRegex.test(email)) {
        results.push({ email, success: false, error: "Invalid email format" });
        continue;
      }

      // Check if participant already exists
      const existing = await ctx.db
        .query("testParticipant")
        .withIndex("by_test_id_email", (q) =>
          q.eq("testId", args.testId).eq("email", email)
        )
        .first();

      if (existing) {
        // If soft-deleted, restore it
        if (existing.deletedAt && existing.deletedAt > 0) {
          await ctx.db.patch(existing._id, {
            deletedAt: undefined,
            addedAt: Date.now(),
          });
          results.push({ email, success: true, id: existing._id });
        } else {
          results.push({ email, success: false, error: "Already exists" });
        }
        continue;
      }

      const id = await ctx.db.insert("testParticipant", {
        testId: args.testId,
        email,
        addedAt: Date.now(),
      });

      results.push({ email, success: true, id });
    }

    return results;
  },
});

/**
 * Remove a participant from the test (soft delete)
 */
export const removeParticipant = mutation({
  args: {
    participantId: v.id("testParticipant"),
  },
  handler: async (ctx, args) => {
    const participant = await ctx.db.get(args.participantId);
    if (!participant) {
      throw new ConvexError({ message: "Participant not found" });
    }

    const { isOwner } = await checkTestOwnership(ctx, participant.testId);
    if (!isOwner) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    await ctx.db.patch(args.participantId, {
      deletedAt: Date.now(),
    });

    return { success: true };
  },
});

/**
 * Add a participant group to the test
 */
export const addParticipantGroup = mutation({
  args: {
    testId: v.id("test"),
    userGroupId: v.id("userGroup"),
  },
  handler: async (ctx, args) => {
    const { isOwner, test } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner || !test) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Verify group exists and belongs to the same organization
    const group = await ctx.db.get(args.userGroupId);
    if (!group || group.deletedAt) {
      throw new ConvexError({ message: "User group not found" });
    }

    if (group.organizationId !== test.organizationId) {
      throw new ConvexError({ message: "Group belongs to different organization" });
    }

    // Check if group is already assigned (including soft-deleted)
    const existing = await ctx.db
      .query("testParticipantGroup")
      .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
      .filter((q) => q.eq(q.field("userGroupId"), args.userGroupId))
      .first();

    if (existing) {
      // If soft-deleted, restore it
      if (existing.deletedAt && existing.deletedAt > 0) {
        await ctx.db.patch(existing._id, {
          deletedAt: undefined,
          addedAt: Date.now(),
        });
        return { id: existing._id };
      }
      throw new ConvexError({ message: "Group already assigned" });
    }

    const id = await ctx.db.insert("testParticipantGroup", {
      testId: args.testId,
      userGroupId: args.userGroupId,
      addedAt: Date.now(),
    });

    return { id };
  },
});

/**
 * Remove a participant group from the test (soft delete)
 */
export const removeParticipantGroup = mutation({
  args: {
    participantGroupId: v.id("testParticipantGroup"),
  },
  handler: async (ctx, args) => {
    const participantGroup = await ctx.db.get(args.participantGroupId);
    if (!participantGroup) {
      throw new ConvexError({ message: "Participant group not found" });
    }

    const { isOwner } = await checkTestOwnership(ctx, participantGroup.testId);
    if (!isOwner) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    await ctx.db.patch(args.participantGroupId, {
      deletedAt: Date.now(),
    });

    return { success: true };
  },
});
