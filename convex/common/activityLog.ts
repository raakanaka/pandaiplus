import { type MutationCtx } from "../_generated/server";
import { type Id } from "../_generated/dataModel";

export type ActivityEventType =
  | "participant_joined"
  | "section_completed"
  | "test_submitted"
  | "test_paused"
  | "test_resumed"
  | "time_extended"
  | "test_ended"
  | "tab_hidden"
  | "tab_visible";

interface ActivityLogParams {
  testId: Id<"test">;
  eventType: ActivityEventType;
  participantId?: Id<"users">;
  participantName?: string;
  participantEmail?: string;
  metadata?: {
    sectionName?: string;
    sectionId?: Id<"testSection">;
    minutes?: number;
    reason?: string;
  };
}

/**
 * Log an activity event for a test
 * Called from mutations to record participant and organizer actions
 */
export async function logActivity(
  ctx: MutationCtx,
  params: ActivityLogParams
): Promise<Id<"testActivityLog">> {
  return await ctx.db.insert("testActivityLog", {
    testId: params.testId,
    eventType: params.eventType,
    participantId: params.participantId,
    participantName: params.participantName,
    participantEmail: params.participantEmail,
    metadata: params.metadata,
    timestamp: Date.now(),
  });
}
