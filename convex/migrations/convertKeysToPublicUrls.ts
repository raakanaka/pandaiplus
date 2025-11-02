import { internalMutation } from "../_generated/server";
import { v } from "convex/values";

/**
 * Helper function to convert R2 key to public URL
 * Format: assets.evaly.io/{key}
 */
export function keyToPublicUrl(key: string): string {
  if (!key) return "";

  // If already a full URL, return as-is
  if (key.startsWith("http://") || key.startsWith("https://")) {
    return key;
  }

  // Convert key to public URL
  return `https://assets.evaly.io/${key}`;
}

/**
 * Migration: Convert all R2 keys in database to public URLs
 * This updates:
 * - users.image
 * - organization.image
 */
export const migrateKeysToPublicUrls = internalMutation({
  args: {
    dryRun: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const dryRun = args.dryRun ?? false;
    const results = {
      usersUpdated: 0,
      organizationsUpdated: 0,
      usersSkipped: 0,
      organizationsSkipped: 0,
    };

    // Migrate users.image
    const users = await ctx.db.query("users").collect();
    for (const user of users) {
      if (user.image && !user.image.startsWith("http")) {
        const publicUrl = keyToPublicUrl(user.image);
        if (!dryRun) {
          await ctx.db.patch(user._id, { image: publicUrl });
        }
        results.usersUpdated++;
      } else {
        results.usersSkipped++;
      }
    }

    // Migrate organization.image
    const organizations = await ctx.db.query("organization").collect();
    for (const org of organizations) {
      if (org.image && !org.image.startsWith("http")) {
        const publicUrl = keyToPublicUrl(org.image);
        if (!dryRun) {
          await ctx.db.patch(org._id, { image: publicUrl });
        }
        results.organizationsUpdated++;
      } else {
        results.organizationsSkipped++;
      }
    }

    return {
      success: true,
      dryRun,
      results,
      message: dryRun
        ? "Dry run completed - no changes made"
        : "Migration completed successfully",
    };
  },
});
