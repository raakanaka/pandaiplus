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
 */
export async function createNotificationInternal(
  ctx: MutationCtx,
  params: CreateNotificationParams
): Promise<{ notificationId: Id<"notification">; batchId: Id<"notificationBatch"> }> {
  const now = Date.now();
  const config = BATCH_CONFIG[params.type];
  const batchKey = generateBatchKey(params.type, params.testId, now);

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

  // Find or create the batch
  const existingBatch = await ctx.db
    .query("notificationBatch")
    .withIndex("by_batch_key", (q) => q.eq("batchKey", batchKey))
    .first();

  let batchId: Id<"notificationBatch">;

  if (existingBatch) {
    // Update existing batch
    const updatedPreviews = updateParticipantPreviews(
      existingBatch.participantPreviews,
      params.participantName,
      params.participantEmail,
      config.maxPreviewCount
    );

    await ctx.db.patch(existingBatch._id, {
      count: existingBatch.count + 1,
      lastEventAt: now,
      participantPreviews: updatedPreviews,
      // Update metadata if provided (latest wins)
      ...(params.metadata && { metadata: params.metadata }),
    });

    batchId = existingBatch._id;
  } else {
    // Create new batch
    const windowMs = config.windowMinutes * 60 * 1000;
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
