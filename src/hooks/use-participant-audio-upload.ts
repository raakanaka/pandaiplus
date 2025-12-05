import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useState, useCallback, useEffect } from "react";

interface UseParticipantAudioUploadProps {
  testAttemptId: Id<"testAttempt">;
  questionId: Id<"question">;
}

/**
 * Hook for uploading audio recordings as test answers
 * Handles generating upload URL, uploading to R2, and saving the answer
 */
export function useParticipantAudioUpload({
  testAttemptId,
  questionId,
}: UseParticipantAudioUploadProps) {
  const generateUploadUrl = useMutation(api.participant.answerMedia.generateAudioUploadUrl);
  const setAnswer = useMutation(api.participant.testAttemptAnswer.setAnswer);

  const [isUploading, setIsUploading] = useState(false);

  // Prevent tab close while uploading
  useEffect(() => {
    if (!isUploading) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "Audio upload in progress. Are you sure you want to leave?";
      return e.returnValue;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isUploading]);

  const uploadAudio = useCallback(
    async (blob: Blob, durationMs: number): Promise<string> => {
      setIsUploading(true);

      try {
        // Determine extension from blob type
        const extension = blob.type.includes("webm") ? "webm" : "mp4";
        const filename = `recording-${Date.now()}.${extension}`;

        // 1. Get presigned upload URL from Convex
        const { uploadUrl, publicUrl } = await generateUploadUrl({
          testAttemptId,
          questionId,
          filename,
          fileSize: blob.size,
          durationMs,
        });

        // 2. Upload directly to R2 with presigned URL
        const uploadResponse = await fetch(uploadUrl, {
          method: "PUT",
          body: blob,
          headers: {
            "Content-Type": blob.type,
          },
        });

        if (!uploadResponse.ok) {
          throw new Error("Failed to upload audio to storage");
        }

        // 3. Save answer with media URL and duration
        await setAnswer({
          testAttemptId,
          questionId,
          answerMediaUrl: publicUrl,
          answerMediaMetadata: {
            extension,
            size: blob.size,
            name: filename,
            durationMs: durationMs > 0 ? durationMs : undefined,
          },
        });

        return publicUrl;
      } finally {
        setIsUploading(false);
      }
    },
    [generateUploadUrl, setAnswer, testAttemptId, questionId]
  );

  return { uploadAudio, isUploading };
}
