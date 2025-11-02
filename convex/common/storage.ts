import { R2 } from "@convex-dev/r2";
import { components } from "../_generated/api";
import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";

/**
 * R2 storage client instance
 * Import this in other files to use R2 utilities (e.g., r2.getUrl(), r2.deleteObject())
 */
export const r2 = new R2(components.r2);

/**
 * Generic R2 client API exports
 * These provide generic upload utilities that can be used across the app
 */
export const { generateUploadUrl, syncMetadata } = r2.clientApi({
  checkUpload: async (ctx) => {
    // Validate that user is authenticated before allowing upload
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }
  },
});

/**
 * Get the R2 CDN URL from environment variables
 */
function getCdnUrl(): string {
  const cdnUrl = process.env.R2_CDN_URL;
  if (!cdnUrl) {
    throw new ConvexError({ message: "R2_CDN_URL environment variable is not set" });
  }
  // Remove trailing slash if present
  return cdnUrl.endsWith("/") ? cdnUrl.slice(0, -1) : cdnUrl;
}

/**
 * Helper function to convert R2 key to public URL
 * Format: {R2_CDN_URL}/{key}
 */
export function keyToPublicUrl(key: string): string {
  if (!key) return "";

  // If already a full URL, return as-is
  if (key.startsWith("http://") || key.startsWith("https://")) {
    return key;
  }

  // Convert key to public URL using CDN URL from env
  const cdnUrl = getCdnUrl();
  return `${cdnUrl}/${key}`;
}

/**
 * Helper function to extract R2 key from public URL
 * Useful for delete operations
 */
export function publicUrlToKey(url: string): string {
  if (!url) return "";

  // If it's not a URL, assume it's already a key
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return url;
  }

  try {
    const cdnUrl = getCdnUrl();
    const prefix = `${cdnUrl}/`;

    if (url.startsWith(prefix)) {
      return url.substring(prefix.length);
    }
  } catch (error) {
    // If CDN URL is not set, try legacy format
    const publicDomain = "assets.evaly.io/";
    const index = url.indexOf(publicDomain);
    if (index !== -1) {
      return url.substring(index + publicDomain.length);
    }
  }

  // If not our public URL format, return as-is
  return url;
}