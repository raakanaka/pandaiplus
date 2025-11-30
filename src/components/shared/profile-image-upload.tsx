;

import * as React from "react";
import { UploadIcon } from "@phosphor-icons/react/dist/csr/Upload";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useProfileImageUpload, validateImageFile, fileToDataUrl } from "@/lib/upload-image";
import { toast } from "sonner";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

interface ProfileImageUploadProps {
  value?: string;
  name?: string;
  className?: string;
  disabled?: boolean;
}

export function ProfileImageUpload({
  value,
  name,
  className,
  disabled = false,
}: ProfileImageUploadProps) {
  const [isUploading, setIsUploading] = React.useState(false);
  const [preview, setPreview] = React.useState<string | undefined>(undefined);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { uploadImage } = useProfileImageUpload();
  const { handleError } = useConvexErrorHandler();

    // Update preview when value or imageUrlFromKey changes
  React.useEffect(() => {
    if (!value) {
      setPreview(undefined);
    } else {
      setPreview(value);
    }
  }, [value]);

  const handleFileSelect = async (file: File) => {
    // Validate file
    const validationError = validateImageFile(file, 5);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setIsUploading(true);

    try {
      // Show preview immediately
      const dataUrl = await fileToDataUrl(file);
      setPreview(dataUrl);

      // UploadIcon to R2 and automatically delete old image (fetched from DB)
      await uploadImage(file);

      toast.success("Profile image uploaded successfully");
    } catch (error) {
      handleError(error, "Failed to upload image");

      // Revert preview on error
      if (value?.startsWith("http") || value?.startsWith("data:")) {
        setPreview(value);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleClick = () => {
    if (!disabled && !isUploading) {
      fileInputRef.current?.click();
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
    // Reset input so the same file can be selected again
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (disabled || isUploading) return;

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const getInitials = () => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div
        className={cn(
          "relative group cursor-pointer",
          disabled && "cursor-not-allowed opacity-50"
        )}
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <Avatar className="size-20 border-2 border-border">
          <AvatarImage src={preview} alt={name || "Profile"} />
          <AvatarFallback className="text-xl">
            {isUploading ? (
              <CircleNotchIcon className="size-6 animate-spin" />
            ) : (
              getInitials()
            )}
          </AvatarFallback>
        </Avatar>

        {/* Hover overlay */}
        {!disabled && !isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
            <UploadIcon className="size-5 text-white" />
          </div>
        )}

        {/* Loading overlay */}
        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
            <CircleNotchIcon className="size-5 text-white animate-spin" />
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileInputChange}
        disabled={disabled || isUploading}
      />
    </div>
  );
}
