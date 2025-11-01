import { R2 } from "@convex-dev/r2";
import { components } from "../_generated/api";
import { mutation, query } from "../_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const r2 = new R2(components.r2);

// Custom mutation to generate upload URL with file extension preserved
export const generateProfileImageUploadUrl = mutation({
  args: {
    filename: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Extract file extension from filename
    const extension = args.filename.split('.').pop()?.toLowerCase() || '';

    // Validate extension
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    if (!allowedExtensions.includes(extension)) {
      throw new Error(`Invalid file type. Allowed: ${allowedExtensions.join(', ')}`);
    }

    // Create key with user ID and extension: profile-images/{userId}/{uuid}.{ext}
    const uuid = crypto.randomUUID();
    const key = `profile-images/${userId}/${uuid}.${extension}`;

    // Generate upload URL with custom key
    // r2.generateUploadUrl returns { key: string, url: string }
    const result = await r2.generateUploadUrl(key);

    return { uploadUrl: result.url, key: result.key };
  },
});

// Custom mutation to sync metadata and handle old image deletion
export const syncProfileImageMetadata = mutation({
  args: {
    key: v.string(),
    oldImageKey: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Delete old image if exists and is not the same as new one
    if (args.oldImageKey && args.oldImageKey !== args.key) {
      try {
        // Only delete R2 keys, not OAuth URLs
        if (!args.oldImageKey.startsWith("http")) {
          await r2.deleteObject(ctx, args.oldImageKey);
        }
      } catch (error) {
        console.error("Failed to delete old image:", error);
        // Don't fail the upload if deletion fails
      }
    }

    // Update user's image field with the new key
    await ctx.db.patch(userId, {
      image: args.key,
    });

    return { success: true };
  },
});

export const { generateUploadUrl, syncMetadata } = r2.clientApi({
  checkUpload: async (ctx) => {
    // Validate that user is authenticated before allowing upload
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
  },
});