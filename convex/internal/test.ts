import { internalMutation } from "../_generated/server";
import { v } from "convex/values";
import type { MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";

/**
 * Shared helper function to finish all active test attempts for a test
 * Used by both manual stopTest and scheduled finishTest
 * This is a regular function (not a mutation) so it can be called directly without scheduler overhead
 */
export async function finishAllActiveTestAttempts(
  ctx: MutationCtx,
  testId: Id<"test">,
  finishedAt: number
): Promise<number> {
  const activeAttempts = await ctx.db
    .query("testAttempt")
    .withIndex("by_test", (q) => q.eq("testId", testId))
    .filter((q) => q.eq(q.field("finishedAt"), undefined))
    .collect();

  for (const attempt of activeAttempts) {
    await ctx.db.patch(attempt._id, {
      finishedAt,
    });
  }

  return activeAttempts.length;
}

/**
 * Shared helper function to finish a test
 * Used by both manual stopTest and scheduled finishTest
 * Handles finishing the test and all active attempts
 */
export async function finishTestWithReason(
  ctx: MutationCtx,
  testId: Id<"test">,
  reason?: string
): Promise<{ success: boolean; finishedCount: number }> {
  const test = await ctx.db.get(testId);

  if (!test) {
    throw new Error("Test not found");
  }

  if (test.deletedAt) {
    throw new Error("Test is deleted");
  }

  if (test.finishedAt) {
    // Test already finished, just return
    return { success: false, finishedCount: 0 };
  }

  const now = Date.now();

  // Update the test with finishedAt and optional reason
  await ctx.db.patch(testId, {
    finishedAt: now,
    stoppedReason: reason,
    finishJobId: undefined, // Clear job ID since test is now finished
  });

  // Auto-finish all active test attempts
  const finishedCount = await finishAllActiveTestAttempts(ctx, testId, now);

  return { success: true, finishedCount };
}

/**
 * Internal function to activate a scheduled test
 * Called by Convex scheduler at the scheduled start time
 */
export const activateTest = internalMutation({
  args: { testId: v.id("test") },
  handler: async (ctx, { testId }) => {
    const test = await ctx.db.get(testId);

    // If test is not found or deleted, silently return
    if (!test || test.deletedAt) {
      console.warn(`Scheduled activation for test ${testId} skipped - test not found or deleted`);
      return;
    }

    // Activate the test and clear the activation job ID
    await ctx.db.patch(testId, {
      isPublished: true,
      activationJobId: undefined // Clear job ID since it's executed
    });
  }
});

/**
 * Internal function to finish a scheduled test
 * Called by Convex scheduler at the scheduled end time
 */
export const finishTest = internalMutation({
  args: { testId: v.id("test") },
  handler: async (ctx, { testId }) => {
    const test = await ctx.db.get(testId);

    // If test is not found or deleted, silently return
    if (!test || test.deletedAt) {
      console.warn(`Scheduled finish for test ${testId} skipped - test not found or deleted`);
      return;
    }

    // Only finish if the test is currently published and not already finished
    if (test.isPublished && !test.finishedAt) {
      const result = await finishTestWithReason(ctx, testId, "Stopped on schedule");
      console.log(`Scheduled finish for test ${testId}: finished ${result.finishedCount} active test attempts`);
    }
  }
});