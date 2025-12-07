import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation } from "../_generated/server";
import { ConvexError, v } from "convex/values";
import { r2, keyToPublicUrl } from "../common/storage";

// Allowed extensions for each media type
// Limited to formats supported by Cloudflare Image Optimization
const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp"];
const ALLOWED_AUDIO_EXTENSIONS = ["mp3", "wav", "ogg", "m4a", "webm"];
const ALLOWED_VIDEO_EXTENSIONS = ["mp4", "webm", "mov"];

// Size limits in bytes
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_AUDIO_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB

/**
 * Generate a pre-signed upload URL for editor media (audio/video)
 * Validates file extension and creates a unique key in R2
 */
export const generateMediaUploadUrl = mutation({
  args: {
    filename: v.string(),
    mediaType: v.union(v.literal("image"), v.literal("audio"), v.literal("video")),
    fileSize: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Get user's organization
    const user = await ctx.db.get(userId);
    if (!user?.selectedOrganizationId) {
      throw new ConvexError({ message: "Organization not found" });
    }

    // Extract file extension from filename
    const extension = args.filename.split(".").pop()?.toLowerCase() || "";

    // Validate extension based on media type
    const allowedExtensions =
      args.mediaType === "image"
        ? ALLOWED_IMAGE_EXTENSIONS
        : args.mediaType === "audio"
          ? ALLOWED_AUDIO_EXTENSIONS
          : ALLOWED_VIDEO_EXTENSIONS;

    if (!allowedExtensions.includes(extension)) {
      throw new ConvexError({
        message: `Invalid file type. Allowed ${args.mediaType} formats: ${allowedExtensions.join(", ")}`,
      });
    }

    // Validate file size
    const maxSize =
      args.mediaType === "image"
        ? MAX_IMAGE_SIZE
        : args.mediaType === "audio"
          ? MAX_AUDIO_SIZE
          : MAX_VIDEO_SIZE;
    if (args.fileSize > maxSize) {
      const maxSizeMB = maxSize / (1024 * 1024);
      throw new ConvexError({
        message: `File too large. Maximum ${args.mediaType} size is ${maxSizeMB}MB`,
      });
    }

    // Create key: editor-media/{organizationId}/{mediaType}/{uuid}.{ext}
    const uuid = crypto.randomUUID();
    const key = `editor-media/${user.selectedOrganizationId}/${args.mediaType}/${uuid}.${extension}`;

    // Generate upload URL with custom key
    const result = await r2.generateUploadUrl(key);

    // Convert key to public URL
    const publicUrl = keyToPublicUrl(result.key);

    return { uploadUrl: result.url, key: result.key, publicUrl };
  },
});
