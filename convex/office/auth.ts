import { v } from "convex/values";
import { query, mutation } from "../_generated/server";

// The access key is stored as an environment variable for security
// Set it via: npx convex env set OFFICE_ACCESS_KEY fikarezi
const OFFICE_ACCESS_KEY = process.env.OFFICE_ACCESS_KEY || "fikarezi";

// Generate a simple session token
function generateSessionToken(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  return `office_${timestamp}_${random}`;
}

/**
 * Validate office access key and return a session token
 */
export const validateAccessKey = mutation({
  args: {
    key: v.string(),
  },
  handler: async (_ctx, args) => {
    if (args.key === OFFICE_ACCESS_KEY) {
      const token = generateSessionToken();
      return {
        success: true,
        token,
      };
    }

    return {
      success: false,
      token: null,
    };
  },
});

/**
 * Verify if a session token is valid
 * For simplicity, we just check if it starts with "office_" and is not too old (24 hours)
 */
export const verifySession = query({
  args: {
    token: v.string(),
  },
  handler: async (_ctx, args) => {
    if (!args.token || !args.token.startsWith("office_")) {
      return { valid: false };
    }

    // Extract timestamp from token
    const parts = args.token.split("_");
    if (parts.length < 2) {
      return { valid: false };
    }

    const timestamp = parseInt(parts[1], 10);
    if (isNaN(timestamp)) {
      return { valid: false };
    }

    // Token expires after 24 hours
    const now = Date.now();
    const twentyFourHours = 24 * 60 * 60 * 1000;
    if (now - timestamp > twentyFourHours) {
      return { valid: false };
    }

    return { valid: true };
  },
});
