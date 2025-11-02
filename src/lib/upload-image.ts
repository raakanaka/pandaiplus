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
 * Hook to upload a profile image using Convex R2 storage
 * Uses two-mutation approach: generate upload URL, then sync metadata after upload
 * The old image is automatically deleted by querying the user's current image from the database
 * @returns A function to upload a profile image and get its key
 */
export function useProfileImageUpload() {
  const generateUploadUrl = useMutation(api.organizer.profile.generateProfileImageUploadUrl);
  const syncMetadata = useMutation(api.organizer.profile.syncProfileImageMetadata);

  const uploadImage = async (file: File): Promise<string> => {
    // Validate the file first
    const validationError = validateImageFile(file);
    if (validationError) {
      throw new Error(validationError);
    }

    try {
      // Step 1: Generate upload URL
      const { uploadUrl, publicUrl } = await generateUploadUrl({
        filename: file.name,
      });

      // Step 2: Upload file to R2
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

      // Step 3: Sync metadata and cleanup old image (automatically fetched from DB)
      await syncMetadata({ publicUrl });

      return publicUrl;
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
