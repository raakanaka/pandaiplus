;

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { UploadIcon } from "@phosphor-icons/react/dist/csr/Upload";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { ConvexError } from "convex/values";

interface OrganizationLogoUploadProps {
  organizationId: Id<"organization">;
  isOwner: boolean;
}

export const OrganizationLogoUpload = ({
  organizationId,
  isOwner,
}: OrganizationLogoUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateUploadUrl = useMutation(
    api.organizer.organization.generateOrganizationLogoUploadUrl
  );
  const syncMetadata = useMutation(
    api.organizer.organization.syncOrganizationLogoMetadata
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    setIsUploading(true);

    try {
      // Step 1: Generate upload URL
      const result = await generateUploadUrl({ organizationId });

      // Step 2: UploadIcon to R2
      const uploadResponse = await fetch(result.uploadUrl, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload image");
      }

      // Step 3: Sync metadata (this will delete old image)
      await syncMetadata({
        organizationId,
        publicUrl: result.publicUrl,
      });

      toast.success("Organization logo updated successfully");

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      const errorMessage =
        error instanceof ConvexError
          ? (error.data as { message: string }).message
          : error instanceof Error
          ? error.message
          : "Failed to upload logo";
      toast.error(errorMessage);
      console.error("Error uploading organization logo:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        disabled={!isOwner || isUploading}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleButtonClick}
        disabled={!isOwner || isUploading}
        className="gap-2"
      >
        {isUploading ? (
          <>
            <CircleNotchIcon className="size-4 animate-spin" />
            Uploading...
          </>
        ) : (
          <>
            <UploadIcon className="size-4" />
            {isOwner ? "Change Logo" : "View Only"}
          </>
        )}
      </Button>
    </div>
  );
};
