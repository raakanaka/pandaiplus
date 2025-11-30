import { v } from "convex/values";
import { query, action, internalQuery } from "../_generated/server";
import { ConvexError } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { polar, type ProductKey } from "../polar";
import { internal } from "../_generated/api";

/**
 * Get the current user's subscription status
 */
export const getCurrentSubscription = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const subscription = await polar.getCurrentSubscription(ctx, { userId: userId as string });
    if (!subscription) {
      return null;
    }

    // Determine plan type by matching product against known products
    const products = await polar.listProducts(ctx);
    const matchedProduct = products.find((p: { id: string }) => p.id === subscription.productId);

    let planType: "pro" | "max" | undefined;
    let billingPeriod: "monthly" | "yearly" | undefined;

    if (matchedProduct) {
      const productName = matchedProduct.name.toLowerCase();
      if (productName.includes("max")) {
        planType = "max";
      } else if (productName.includes("pro")) {
        planType = "pro";
      }

      // Determine billing period from product name or recurring interval
      if (productName.includes("yearly") || matchedProduct.recurringInterval === "year") {
        billingPeriod = "yearly";
      } else {
        billingPeriod = "monthly";
      }
    }

    return {
      id: subscription.id,
      status: subscription.status,
      planType,
      billingPeriod,
      currentPeriodEnd: subscription.currentPeriodEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      productId: subscription.productId,
    };
  },
});

/**
 * Get all available Polar products
 */
export const getProducts = query({
  args: {},
  handler: async (ctx) => {
    const products = await polar.listProducts(ctx);
    return products;
  },
});

/**
 * Internal query to get user data for checkout
 */
export const getUserForCheckout = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      return null;
    }
    return {
      id: user._id,
      email: user.email,
    };
  },
});

/**
 * Create a checkout session for a specific product
 * Returns a checkout URL that the user can be redirected to
 */
export const createCheckoutSession = action({
  args: {
    productKey: v.union(
      v.literal("proMonthly"),
      v.literal("proYearly"),
      v.literal("maxMonthly"),
      v.literal("maxYearly")
    ),
    successUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Get user data via internal query (actions can't access ctx.db directly)
    const user = await ctx.runQuery(internal.organizer.subscription.getUserForCheckout, {
      userId,
    });
    if (!user) {
      throw new ConvexError({ message: "User not found" });
    }

    // Get the product ID based on the product key
    // First, we need to list products and find the matching one
    const products = await polar.listProducts(ctx);

    // Find the product that matches the product key
    // Product naming convention: "Pro Monthly", "Pro Yearly", "Max Monthly", "Max Yearly"
    const productKey = args.productKey;
    const searchName = productKey
      .replace("proMonthly", "Pro Monthly")
      .replace("proYearly", "Pro Yearly")
      .replace("maxMonthly", "Max Monthly")
      .replace("maxYearly", "Max Yearly");

    const product = products.find(
      (p: { id: string; name: string }) => p.name.toLowerCase() === searchName.toLowerCase()
    );

    if (!product) {
      throw new ConvexError({
        message: `Product not found: ${searchName}. Make sure you have created the products in Polar.`,
      });
    }

    // Get the origin from the success URL
    const origin = new URL(args.successUrl).origin;

    // Create a checkout session (this also creates a Polar customer if needed)
    const checkout = await polar.createCheckoutSession(ctx, {
      productIds: [product.id],
      userId: userId as string,
      email: user.email ?? "",
      origin,
      successUrl: args.successUrl,
    });

    // Get the Polar customer to save the ID for webhook lookups
    const customer = await polar.getCustomerByUserId(ctx, userId as string);
    if (customer) {
      await ctx.runMutation(internal.polar_helpers.savePolarCustomerId, {
        userId,
        polarCustomerId: customer.id,
      });
    }

    return {
      checkoutUrl: checkout.url,
      checkoutId: checkout.id,
    };
  },
});

/**
 * Generate a customer portal URL for managing subscription
 */
export const createCustomerPortalSession = action({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    const result = await polar.createCustomerPortalSession(ctx, {
      userId: userId as string,
    });

    return result.url;
  },
});

/**
 * Cancel the current subscription
 */
export const cancelSubscription = action({
  args: {
    revokeImmediately: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    await polar.cancelSubscription(ctx, {
      revokeImmediately: args.revokeImmediately ?? false,
    });

    return { success: true };
  },
});

/**
 * Change to a different subscription plan
 */
export const changeSubscription = action({
  args: {
    productId: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    await polar.changeSubscription(ctx, {
      productId: args.productId,
    });

    return { success: true };
  },
});

/**
 * Get the product key for a given plan and billing period
 */
export function getProductKeyForPlan(
  plan: "pro" | "max",
  billingPeriod: "monthly" | "yearly"
): ProductKey {
  const key = `${plan}${billingPeriod.charAt(0).toUpperCase()}${billingPeriod.slice(1)}` as ProductKey;
  return key;
}

/**
 * Manually sync subscription status to organization plan
 * Use this to fix out-of-sync subscription states
 */
export const syncSubscriptionToOrganization = action({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Get current subscription from Polar
    const subscription = await polar.getCurrentSubscription(ctx, {
      userId: userId as string,
    });

    // Get user's selected organization
    const user = await ctx.runQuery(internal.organizer.subscription.getUserForCheckout, {
      userId,
    });

    if (!user) {
      throw new ConvexError({ message: "User not found" });
    }

    // Get full user to check selectedOrganizationId
    const fullUser = await ctx.runQuery(internal.polar_helpers.getUserById, { userId });
    if (!fullUser?.selectedOrganizationId) {
      throw new ConvexError({ message: "No organization selected" });
    }

    // Determine plan type from subscription
    let planType: "free" | "pro" | "max" = "free";

    if (subscription && subscription.status === "active") {
      // Get product name to determine plan
      const products = await polar.listProducts(ctx);
      const matchedProduct = products.find(
        (p: { id: string; name: string }) => p.id === subscription.productId
      );

      if (matchedProduct) {
        const productName = matchedProduct.name.toLowerCase();
        if (productName.includes("max")) {
          planType = "max";
        } else if (productName.includes("pro")) {
          planType = "pro";
        }
      }
    }

    // Update organization plan
    await ctx.runMutation(internal.organizer.billing.updateOrganizationPlan, {
      organizationId: fullUser.selectedOrganizationId,
      plan: planType,
    });

    return {
      success: true,
      plan: planType,
      subscriptionStatus: subscription?.status ?? "none",
    };
  },
});
