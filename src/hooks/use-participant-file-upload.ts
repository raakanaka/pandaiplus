import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useState, useCallback, useEffect } from "react";

interface UseParticipantFileUploadProps {
  testAttemptId: Id<"testAttempt">;
  questionId: Id<"question">;
}

/**
 * Hook for uploading files as test answers
 * Handles generating upload URL, uploading to R2, and saving the answer
 */
export function useParticipantFileUpload({
  testAttemptId,
  questionId,
}: UseParticipantFileUploadProps) {
  const generateUploadUrl = useMutation(api.participant.answerMedia.generateFileUploadUrl);
  const setAnswer = useMutation(api.participant.testAttemptAnswer.setAnswer);

  const [isUploading, setIsUploading] = useState(false);

  // Prevent tab close while uploading
  useEffect(() => {
    if (!isUploading) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "File upload in progress. Are you sure you want to leave?";
      return e.returnValue;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isUploading]);

  const uploadFile = useCallback(
    async (file: File): Promise<string> => {
      setIsUploading(true);

      try {
        // 1. Get presigned upload URL from Convex
        const { uploadUrl, publicUrl } = await generateUploadUrl({
          testAttemptId,
          questionId,
          filename: file.name,
          fileSize: file.size,
        });

        // 2. Upload directly to R2 with presigned URL
        const uploadResponse = await fetch(uploadUrl, {
          method: "PUT",
          body: file,
          headers: {
            "Content-Type": file.type || "application/octet-stream",
          },
        });

        if (!uploadResponse.ok) {
          throw new Error("Failed to upload file to storage");
        }

        // 3. Extract extension from filename
        const extension = file.name.split(".").pop()?.toLowerCase() || "bin";

        // 4. Save answer with media URL and metadata
        await setAnswer({
          testAttemptId,
          questionId,
          answerMediaUrl: publicUrl,
          answerMediaMetadata: {
            extension,
            size: file.size,
            name: file.name,
          },
        });

        return publicUrl;
      } finally {
        setIsUploading(false);
      }
    },
    [generateUploadUrl, setAnswer, testAttemptId, questionId]
  );

  return { uploadFile, isUploading };
}
