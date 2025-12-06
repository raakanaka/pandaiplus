import { type MutationCtx } from "../_generated/server";
import { type Id } from "../_generated/dataModel";
import {
  BATCH_CONFIG,
  type NotificationType,
} from "./notificationTypes";

/**
 * Metadata type for notifications
 */
export type NotificationMetadata = {
  sectionName?: string;
  reason?: string;
  limit?: number;
  current?: number;
  memberName?: string;
  memberEmail?: string;
};

/**
 * Parameters for creating a notification
 */
export type CreateNotificationParams = {
  organizationId: Id<"organization">;
  type: NotificationType;
  testId?: Id<"test">;
  testName?: string;
  participantId?: Id<"users">;
  participantName?: string;
  participantEmail?: string;
  metadata?: NotificationMetadata;
};

/**
 * Generates a time-windowed batch key for grouping notifications.
 * Notifications with the same batch key are grouped together in the UI.
 *
 * Format: "{type}:{testId}:{timeWindowBucket}" or "{type}:{timeWindowBucket}"
 */
export function generateBatchKey(
  type: NotificationType,
  testId: Id<"test"> | undefined,
  timestamp: number
): string {
  const config = BATCH_CONFIG[type];
  const windowMs = config.windowMinutes * 60 * 1000;

  // If no batching, use timestamp directly (each event is unique)
  if (windowMs === 0) {
    const testPart = testId ? `:${testId}` : "";
    return `${type}${testPart}:${timestamp}`;
  }

  // Calculate time window bucket
  const windowBucket = Math.floor(timestamp / windowMs);
  const testPart = testId ? `:${testId}` : "";
  return `${type}${testPart}:${windowBucket}`;
}

/**
 * Creates a notification and updates/creates the corresponding batch.
 * This is the main function for adding notifications to the system.
 *
 * Batching logic:
 * - Find the most recent UNREAD batch for this type+test combination within time window
 * - If found, update that batch (increment count)
 * - If not found (or all are read), create a NEW batch
 * - This ensures users don't miss new events after reading a notification
 */
export async function createNotificationInternal(
  ctx: MutationCtx,
  params: CreateNotificationParams
): Promise<{ notificationId: Id<"notification">; batchId: Id<"notificationBatch"> }> {
  const now = Date.now();
  const config = BATCH_CONFIG[params.type];
  const windowMs = config.windowMinutes * 60 * 1000;

  // Find the most recent batch for this type+test+organization that's still within the time window
  let candidateBatch = null;

  if (windowMs > 0) {
    // For batched types, find recent batches using the specific index
    const recentBatches = await ctx.db
      .query("notificationBatch")
      .withIndex("by_organization_type_test", (q) => {
        let query = q.eq("organizationId", params.organizationId).eq("type", params.type);
        // Add testId to query (handles both defined and undefined)
        return query.eq("testId", params.testId);
      })
      .order("desc")
      .filter((q) => q.gte(q.field("lastEventAt"), now - windowMs))
      .take(5);

    // Find an unread batch (most recent first)
    for (const batch of recentBatches) {
      const hasBeenRead = await ctx.db
        .query("notificationRead")
        .withIndex("by_batch", (q) => q.eq("notificationBatchId", batch._id))
        .first();

      if (!hasBeenRead) {
        candidateBatch = batch;
        break;
      }
    }
  }

  // Generate a unique batch key for new batches
  const batchKey = candidateBatch?.batchKey ?? `${params.type}:${params.testId ?? "global"}:${now}`;

  // Create the individual notification record
  const notificationId = await ctx.db.insert("notification", {
    organizationId: params.organizationId,
    type: params.type,
    batchKey,
    testId: params.testId,
    testName: params.testName,
    participantId: params.participantId,
    participantName: params.participantName,
    participantEmail: params.participantEmail,
    metadata: params.metadata,
    createdAt: now,
  });

  let batchId: Id<"notificationBatch">;

  if (candidateBatch) {
    // Update existing unread batch
    const updatedPreviews = updateParticipantPreviews(
      candidateBatch.participantPreviews,
      params.participantName,
      params.participantEmail,
      config.maxPreviewCount
    );

    await ctx.db.patch(candidateBatch._id, {
      count: candidateBatch.count + 1,
      lastEventAt: now,
      participantPreviews: updatedPreviews,
      // Update testName if not set but provided now
      ...(!candidateBatch.testName && params.testName && { testName: params.testName }),
      // Update metadata if provided (latest wins)
      ...(params.metadata && { metadata: params.metadata }),
    });

    batchId = candidateBatch._id;
  } else {
    // Create new batch
    const expiresAt = windowMs === 0 ? now : now + windowMs;

    const initialPreviews = updateParticipantPreviews(
      undefined,
      params.participantName,
      params.participantEmail,
      config.maxPreviewCount
    );

    batchId = await ctx.db.insert("notificationBatch", {
      organizationId: params.organizationId,
      batchKey,
      type: params.type,
      count: 1,
      testId: params.testId,
      testName: params.testName,
      participantPreviews: initialPreviews,
      metadata: params.metadata,
      firstEventAt: now,
      lastEventAt: now,
      expiresAt,
    });
  }

  return { notificationId, batchId };
}

/**
 * Updates the participant previews array for a batch.
 * Keeps up to maxCount unique participants for display preview.
 */
function updateParticipantPreviews(
  existing: Array<{ name?: string; email?: string }> | undefined,
  name: string | undefined,
  email: string | undefined,
  maxCount: number
): Array<{ name?: string; email?: string }> | undefined {
  // If maxCount is 0 or no participant info, return undefined
  if (maxCount === 0 || (!name && !email)) {
    return existing;
  }

  const previews = existing ? [...existing] : [];

  // Check if this participant is already in the previews
  const exists = previews.some(
    (p) => (email && p.email === email) || (name && p.name === name)
  );

  if (!exists && previews.length < maxCount) {
    previews.push({ name, email });
  }

  return previews.length > 0 ? previews : undefined;
}
