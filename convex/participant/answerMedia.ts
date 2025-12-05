import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation } from "../_generated/server";
import { ConvexError, v } from "convex/values";
import { r2, keyToPublicUrl } from "../common/storage";

// Allowed audio extensions for participant uploads
const ALLOWED_AUDIO_EXTENSIONS = ["webm", "mp3", "wav", "ogg", "m4a"];

// Size limit: 50MB for audio (enough for 10 min at reasonable quality)
const MAX_AUDIO_SIZE = 50 * 1024 * 1024;

// Max recording duration: 10 minutes in milliseconds
export const MAX_RECORDING_DURATION_MS = 10 * 60 * 1000;

/**
 * Generate a pre-signed upload URL for participant audio answer
 * Validates ownership, test state, and file constraints
 */
export const generateAudioUploadUrl = mutation({
  args: {
    testAttemptId: v.id("testAttempt"),
    questionId: v.id("question"),
    filename: v.string(),
    fileSize: v.number(),
    durationMs: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError({ message: "Not authenticated" });
    }

    // Verify test attempt ownership
    const testAttempt = await ctx.db.get(args.testAttemptId);
    if (!testAttempt) {
      throw new ConvexError({ message: "Test attempt not found" });
    }

    if (testAttempt.participantId !== userId) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Check if attempt is already finished
    if (testAttempt.finishedAt) {
      throw new ConvexError({ message: "Test attempt already submitted" });
    }

    // Check if test is still accepting responses
    const test = await ctx.db.get(testAttempt.testId);
    if (!test) {
      throw new ConvexError({ message: "Test not found" });
    }

    if (test.finishedAt) {
      throw new ConvexError({
        message: "This test has been stopped and is no longer accepting responses.",
      });
    }

    if (test.pausedAt) {
      throw new ConvexError({
        message: "This test is currently paused. Please wait for the organizer to resume.",
        code: "TEST_PAUSED",
      });
    }

    // Validate question exists and is audio-response type
    const question = await ctx.db.get(args.questionId);
    if (!question) {
      throw new ConvexError({ message: "Question not found" });
    }

    if (question.type !== "audio-response") {
      throw new ConvexError({ message: "This question does not accept audio responses" });
    }

    // Validate recording duration (10 minutes max)
    // Only validate if durationMs is a positive finite number
    if (
      args.durationMs &&
      Number.isFinite(args.durationMs) &&
      args.durationMs > MAX_RECORDING_DURATION_MS
    ) {
      throw new ConvexError({
        message: "Recording exceeds maximum duration of 10 minutes",
      });
    }

    // Extract and validate extension
    const extension = args.filename.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_AUDIO_EXTENSIONS.includes(extension)) {
      throw new ConvexError({
        message: `Invalid audio format. Allowed: ${ALLOWED_AUDIO_EXTENSIONS.join(", ")}`,
      });
    }

    // Validate file size
    if (args.fileSize > MAX_AUDIO_SIZE) {
      throw new ConvexError({
        message: "Audio file too large. Maximum size is 50MB",
      });
    }

    // Create key: answer-media/{testId}/{attemptId}/{questionId}/{uuid}.{ext}
    const uuid = crypto.randomUUID();
    const key = `answer-media/${testAttempt.testId}/${args.testAttemptId}/${args.questionId}/${uuid}.${extension}`;

    // Generate upload URL
    const result = await r2.generateUploadUrl(key);
    const publicUrl = keyToPublicUrl(result.key);

    return { uploadUrl: result.url, key: result.key, publicUrl };
  },
});
