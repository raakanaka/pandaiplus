import { httpRouter } from "convex/server";
import type { GenericMutationCtx, GenericDataModel } from "convex/server";
import type { WebhookSubscriptionCreatedPayload } from "@polar-sh/sdk/models/components/webhooksubscriptioncreatedpayload.js";
import type { WebhookSubscriptionUpdatedPayload } from "@polar-sh/sdk/models/components/webhooksubscriptionupdatedpayload.js";
import type { WebhookProductCreatedPayload } from "@polar-sh/sdk/models/components/webhookproductcreatedpayload.js";
import type { WebhookProductUpdatedPayload } from "@polar-sh/sdk/models/components/webhookproductupdatedpayload.js";
import { auth } from "./auth";
import { polar } from "./polar";
import { internal } from "./_generated/api";

const http = httpRouter();

auth.addHttpRoutes(http);

type RunMutationCtx = {
  runQuery: GenericMutationCtx<GenericDataModel>["runQuery"];
  runMutation: GenericMutationCtx<GenericDataModel>["runMutation"];
};

/**
 * Helper to find the plan type from a Polar product ID
 * by matching against the configured product IDs
 */
async function findPlanTypeFromProductId(
  ctx: RunMutationCtx,
  productId: string
): Promise<"pro" | "max" | null> {
  // Get all products from Polar
  const products = await polar.listProducts(ctx);

  // Find the product that matches the productId
  const matchedProduct = products.find((p: { id: string; name: string }) => p.id === productId);
  if (!matchedProduct) {
    return null;
  }

  // Match by product name to determine plan type
  // Product names should contain "Pro" or "Max"
  const productName = matchedProduct.name.toLowerCase();
  if (productName.includes("max")) {
    return "max";
  } else if (productName.includes("pro")) {
    return "pro";
  }

  return null;
}

/**
 * Register Polar webhook routes
 * Handles subscription lifecycle events from Polar
 */
polar.registerRoutes(http, {
  /**
   * Called when a new subscription is created
   * Updates the organization's plan based on the subscribed product
   */
  onSubscriptionCreated: async (
    ctx: RunMutationCtx,
    event: WebhookSubscriptionCreatedPayload
  ) => {
    const subscription = event.data;
    const polarCustomerId = subscription.customerId;

    if (!polarCustomerId) {
      console.error("Polar subscription created without customerId:", subscription.id);
      return;
    }

    // Look up user by Polar customer ID (stored in our users table)
    const user = await ctx.runQuery(internal.polar_helpers.getUserByPolarCustomerId, {
      polarCustomerId,
    });
    if (!user) {
      console.error("User not found for Polar customer:", polarCustomerId);
      return;
    }

    if (!user.selectedOrganizationId) {
      console.error("User has no selected organization:", user._id);
      return;
    }

    // Determine the plan from the product
    const planType = await findPlanTypeFromProductId(ctx, subscription.productId);

    if (planType) {
      await ctx.runMutation(internal.organizer.billing.updateOrganizationPlan, {
        organizationId: user.selectedOrganizationId,
        plan: planType,
      });
      console.log(`Updated organization ${user.selectedOrganizationId} to plan: ${planType}`);
    }
  },

  /**
   * Called when a subscription is updated (upgraded, downgraded, cancelled, etc.)
   * Updates the organization's plan accordingly
   */
  onSubscriptionUpdated: async (
    ctx: RunMutationCtx,
    event: WebhookSubscriptionUpdatedPayload
  ) => {
    const subscription = event.data;
    const polarCustomerId = subscription.customerId;

    if (!polarCustomerId) {
      console.error("Polar subscription updated without customerId:", subscription.id);
      return;
    }

    // Look up user by Polar customer ID (stored in our users table)
    const user = await ctx.runQuery(internal.polar_helpers.getUserByPolarCustomerId, {
      polarCustomerId,
    });
    if (!user) {
      console.error("User not found for Polar customer:", polarCustomerId);
      return;
    }

    if (!user.selectedOrganizationId) {
      console.error("User has no selected organization:", user._id);
      return;
    }

    // Check if subscription is cancelled or ended
    if (subscription.status === "canceled" || subscription.endedAt) {
      // Downgrade to free plan
      await ctx.runMutation(internal.organizer.billing.updateOrganizationPlan, {
        organizationId: user.selectedOrganizationId,
        plan: "free",
      });
      console.log(`Downgraded organization ${user.selectedOrganizationId} to free (subscription cancelled)`);

      // Log cancellation reason if available
      if (subscription.customerCancellationReason) {
        console.log("Cancellation reason:", subscription.customerCancellationReason);
      }
      if (subscription.customerCancellationComment) {
        console.log("Cancellation comment:", subscription.customerCancellationComment);
      }
      return;
    }

    // Update to the new plan based on product
    const planType = await findPlanTypeFromProductId(ctx, subscription.productId);

    if (planType) {
      await ctx.runMutation(internal.organizer.billing.updateOrganizationPlan, {
        organizationId: user.selectedOrganizationId,
        plan: planType,
      });
      console.log(`Updated organization ${user.selectedOrganizationId} to plan: ${planType}`);
    }
  },

  /**
   * Called when a product is created in Polar
   * Useful for syncing product information
   */
  onProductCreated: async (
    _ctx: RunMutationCtx,
    event: WebhookProductCreatedPayload
  ) => {
    console.log("Product created in Polar:", event.data.id, event.data.name);
  },

  /**
   * Called when a product is updated in Polar
   * Useful for syncing product information
   */
  onProductUpdated: async (
    _ctx: RunMutationCtx,
    event: WebhookProductUpdatedPayload
  ) => {
    console.log("Product updated in Polar:", event.data.id, event.data.name);
  },
});

export default http;
