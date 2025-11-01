import { R2 } from "@convex-dev/r2";
import { components } from "../_generated/api";
import { getAuthUserId } from "@convex-dev/auth/server";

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
      throw new Error("Not authenticated");
    }
  },
});