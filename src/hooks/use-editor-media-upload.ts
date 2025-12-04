import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { MediaType } from "@/components/shared/editor/editor.media-upload";
import { useState, useEffect, useCallback } from "react";

/**
 * Hook for uploading media files in the editor
 * Returns upload function and uploading state for UI control
 */
export function useEditorMediaUpload() {
  const generateUploadUrl = useMutation(api.organizer.editorMedia.generateMediaUploadUrl);
  const [uploadCount, setUploadCount] = useState(0);
  const isUploading = uploadCount > 0;

  // Prevent tab close while uploading
  useEffect(() => {
    if (!isUploading) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "You have uploads in progress. Are you sure you want to leave?";
      return e.returnValue;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isUploading]);

  const uploadMedia = useCallback(async (file: File, mediaType: MediaType): Promise<string> => {
    setUploadCount((c) => c + 1);

    try {
      // 1. Get presigned upload URL from Convex
      const { uploadUrl, publicUrl } = await generateUploadUrl({
        filename: file.name,
        mediaType,
        fileSize: file.size,
      });

      // 2. Upload directly to R2 with presigned URL
      const uploadResponse = await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error(`Failed to upload ${mediaType} to storage`);
      }

      // 3. Return the public URL
      return publicUrl;
    } finally {
      setUploadCount((c) => c - 1);
    }
  }, [generateUploadUrl]);

  return { uploadMedia, isUploading };
}
