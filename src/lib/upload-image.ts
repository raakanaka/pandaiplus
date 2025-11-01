import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";

/**
 * Validates an image file
 * @param file - The file to validate
 * @param maxSizeMB - Maximum file size in megabytes (default: 5MB)
 * @returns An error message if validation fails, null otherwise
 */
export function validateImageFile(
  file: File,
  maxSizeMB: number = 5
): string | null {
  // Check file type
  if (!file.type.startsWith("image/")) {
    return "Please select an image file";
  }

  // Check file size
  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return `Image size must be less than ${maxSizeMB}MB`;
  }

  return null;
}

/**
 * Hook to upload a profile image using Convex R2 storage with custom key
 * This preserves file extension and handles old image deletion
 * @returns A function to upload a profile image and get its key
 */
export function useProfileImageUpload() {
  const generateUploadUrl = useMutation(api.common.storage.generateProfileImageUploadUrl);
  const syncMetadata = useMutation(api.common.storage.syncProfileImageMetadata);

  const uploadImage = async (file: File, oldImageKey?: string): Promise<string> => {
    // Validate the file first
    const validationError = validateImageFile(file);
    if (validationError) {
      throw new Error(validationError);
    }

    try {
      // Generate upload URL with custom key that includes file extension
      const { uploadUrl, key } = await generateUploadUrl({ filename: file.name });

      // Upload file to R2
      const uploadResponse = await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload image to storage");
      }

      // Sync metadata and save to database (also deletes old image if exists)
      await syncMetadata({ key, oldImageKey });

      return key;
    } catch (error) {
      console.error("Image upload error:", error);
      throw new Error(
        error instanceof Error ? error.message : "Failed to upload image"
      );
    }
  };

  return { uploadImage };
}

/**
 * Creates a data URL from a file for preview purposes
 * @param file - The file to convert
 * @returns A promise that resolves to the data URL
 */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
