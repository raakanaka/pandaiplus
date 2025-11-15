import { getAuthSessionId, getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "../_generated/server";
import { type Id } from "../_generated/dataModel";
import { ConvexError, v } from "convex/values";
import { r2, keyToPublicUrl, publicUrlToKey } from "../common/storage";

export const isAuthenticated = query({
  args: {},
  handler: async (ctx) => {
    const sessionId = await getAuthSessionId(ctx);
    return sessionId;
  },
});

export const getProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return undefined;
    }
    const user = await ctx.db
      .query("users")
      .withIndex("by_id", (q) => q.eq("_id", userId))
      .first();

    let organizer;
    let organization;
    let imageUrl;

    if (user?.selectedOrganizerId) {
      organizer = await ctx.db
        .query("organizer")
        .withIndex("by_id", (q) => q.eq("_id", user?.selectedOrganizerId as Id<"organizer">))
        .first();
    }

    if (user?.selectedOrganizationId) {
      organization = await ctx.db
        .query("organization")
        .withIndex("by_id", (q) => q.eq("_id", user?.selectedOrganizationId as Id<"organization">))
        .first();
    }

    // Image is already stored as public URL in database
    imageUrl = user?.image;

    return {
      ...user,
      image: imageUrl,
      organizer,
      organization,
    };
  },
});

export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    phone: v.optional(v.string()),
    bio: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Only update fields that are provided
    // Note: Image is handled separately via syncProfileImageMetadata mutation
    const updateData: Record<string, string | undefined> = {};
    if (args.name !== undefined) updateData.name = args.name;
    if (args.phone !== undefined) updateData.phone = args.phone;
    if (args.bio !== undefined) updateData.bio = args.bio;

    await ctx.db.patch(userId, updateData);

    return {
      success: true,
    };
  },
});

export const createInitialOrganization = mutation({
  args: {
    fullName: v.string(),
    organizationName: v.string(),
    organizationType: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return undefined;
    }

    // Create organization
    const organization = await ctx.db.insert("organization", {
      name: args.organizationName,
      type: args.organizationType,
    });

    console.log("organization", organization);
    if (!organization){
      throw new ConvexError({ message: "Failed to create organization" });
    }

    // Create organizer
    const organizer = await ctx.db.insert("organizer", {
      userId,
      organizationId: organization,
      level: "owner",
    });

    if (!organizer){
      throw new ConvexError({ message: "Failed to create organizer" });
    }

    // Update user
    await ctx.db.patch(userId, {
      name: args.fullName,
      selectedOrganizationId: organization,
      selectedOrganizerId: organizer,
    });

    return organization;
  },
});

/**
 * Generate a pre-signed upload URL for profile image upload
 * Validates file extension and creates a unique key in R2
 */
export const generateProfileImageUploadUrl = mutation({
  args: {
    filename: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Extract file extension from filename
    const extension = args.filename.split('.').pop()?.toLowerCase() || '';

    // Validate extension
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    if (!allowedExtensions.includes(extension)) {
      throw new ConvexError({ message: `Invalid file type. Allowed: ${allowedExtensions.join(', ')}` });
    }

    // Create key with user ID and extension: profile-images/{userId}/{uuid}.{ext}
    const uuid = crypto.randomUUID();
    const key = `profile-images/${userId}/${uuid}.${extension}`;

    // Generate upload URL with custom key
    const result = await r2.generateUploadUrl(key);

    // Convert key to public URL for storage in database
    const publicUrl = keyToPublicUrl(result.key);

    return { uploadUrl: result.url, key: result.key, publicUrl };
  },
});

/**
 * Sync profile image metadata after upload
 * Updates user.image with the public URL and deletes old image from R2
 */
export const syncProfileImageMetadata = mutation({
  args: {
    publicUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Get user's current image from database
    const user = await ctx.db.get(userId);
    const oldImageUrl = user?.image;

    // Delete old image if exists and is not the same as new one
    if (oldImageUrl && oldImageUrl !== args.publicUrl) {
      try {
        // Convert public URL to key for deletion
        const oldKey = publicUrlToKey(oldImageUrl);

        // Only delete if it's an R2 key (not OAuth URLs or default avatar)
        if (oldKey && !oldImageUrl.includes("googleusercontent.com") && !oldImageUrl.includes("evaly.io/images/avatar-placeholder")) {
          await r2.deleteObject(ctx, oldKey);
        }
      } catch (error) {
        console.error("Failed to delete old image:", error);
        // Don't fail the upload if deletion fails
      }
    }

    // Update user's image field with the new public URL
    await ctx.db.patch(userId, {
      image: args.publicUrl,
    });

    return { success: true };
  },
});
