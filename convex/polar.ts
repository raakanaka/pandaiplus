import { Polar } from "@convex-dev/polar";
import { components, internal } from "./_generated/api";

/**
 * Product key mapping for Polar
 * These keys map to Polar product IDs set in the Polar dashboard
 *
 * You need to create these products in Polar and set their IDs as environment variables:
 * - POLAR_PRODUCT_PRO_MONTHLY
 * - POLAR_PRODUCT_PRO_YEARLY
 * - POLAR_PRODUCT_MAX_MONTHLY
 * - POLAR_PRODUCT_MAX_YEARLY
 */
export const PRODUCT_KEYS = {
  proMonthly: "proMonthly",
  proYearly: "proYearly",
  maxMonthly: "maxMonthly",
  maxYearly: "maxYearly",
} as const;

export type ProductKey = keyof typeof PRODUCT_KEYS;

/**
 * Map product keys to plan types
 */
export const PRODUCT_TO_PLAN: Record<ProductKey, "pro" | "max"> = {
  proMonthly: "pro",
  proYearly: "pro",
  maxMonthly: "max",
  maxYearly: "max",
};

/**
 * Get the billing period from a product key
 */
export function getBillingPeriod(
  productKey: ProductKey
): "monthly" | "yearly" {
  return productKey.includes("Yearly") ? "yearly" : "monthly";
}

type UserInfo = { userId: string; email: string };

/**
 * Polar client instance
 *
 * Product IDs should be configured in the Polar dashboard and added here.
 * For now, we use placeholder IDs that need to be replaced with actual Polar product IDs.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const polar = new Polar<any, any>(components.polar, {
  /**
   * Get user info for Polar
   * This is called when creating checkouts and managing subscriptions
   * Uses runQuery since we only have access to RunQueryCtx
   */
  getUserInfo: async (ctx): Promise<UserInfo> => {
    const result = await ctx.runQuery(internal.polar_helpers.getCurrentUserForPolar);
    return result as UserInfo;
  },

  /**
   * Product mappings
   * Replace these placeholder IDs with your actual Polar product IDs
   *
   * To get product IDs:
   * 1. Go to your Polar dashboard
   * 2. Create products for each plan/period combination
   * 3. Copy the product IDs and add them here
   *
   * Format: { productKey: "polar_product_id" }
   */
  products: {
    // Pro plan products
    proMonthly: process.env.POLAR_PRODUCT_PRO_MONTHLY ?? "PLACEHOLDER_PRO_MONTHLY",
    proYearly: process.env.POLAR_PRODUCT_PRO_YEARLY ?? "PLACEHOLDER_PRO_YEARLY",
    // Max plan products
    maxMonthly: process.env.POLAR_PRODUCT_MAX_MONTHLY ?? "PLACEHOLDER_MAX_MONTHLY",
    maxYearly: process.env.POLAR_PRODUCT_MAX_YEARLY ?? "PLACEHOLDER_MAX_YEARLY",
  },
});
