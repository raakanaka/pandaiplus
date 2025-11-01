"use client";

import * as React from "react";
import { Upload, X, Loader2, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useProfileImageUpload, validateImageFile, fileToDataUrl } from "@/lib/upload-image";
import { toast } from "sonner";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";

interface ProfileImageUploadProps {
  value?: string;
  name?: string;
  onChange: (url: string | undefined) => void;
  className?: string;
  disabled?: boolean;
}

export function ProfileImageUpload({
  value,
  name,
  onChange,
  className,
  disabled = false,
}: ProfileImageUploadProps) {
  const [isUploading, setIsUploading] = React.useState(false);
  const [preview, setPreview] = React.useState<string | undefined>(undefined);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { uploadImage } = useProfileImageUpload();

  // Check if value is a key (not URL or data URL)
  const isKey = value && !value.startsWith("http") && !value.startsWith("data:");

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

      // Upload to R2 and automatically delete old image
      const key = await uploadImage(file, value);

      // Update form field with new key
      onChange(key);

      toast.success("Profile image uploaded successfully");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to upload image");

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

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!disabled && !isUploading) {
      setPreview(undefined);
      onChange(undefined);
      toast.success("Profile image removed");
    }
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
        <Avatar className="size-32 border-2 border-border">
          <AvatarImage src={preview} alt={name || "Profile"} />
          <AvatarFallback className="text-2xl">
            {isUploading ? (
              <Loader2 className="size-8 animate-spin" />
            ) : (
              getInitials()
            )}
          </AvatarFallback>
        </Avatar>

        {/* Hover overlay */}
        {!disabled && !isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
            <Upload className="size-6 text-white" />
          </div>
        )}

        {/* Loading overlay */}
        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
            <Loader2 className="size-6 text-white animate-spin" />
          </div>
        )}

        {/* Remove button */}
        {preview && !disabled && !isUploading && (
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute -top-2 -right-2 size-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleRemove}
          >
            <X className="size-3" />
          </Button>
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

      <div className="text-center space-y-0.5">
        <p className="text-xs text-muted-foreground">
          {isUploading
            ? "Uploading..."
            : "Click or drag to upload"}
        </p>
        <p className="text-xs text-muted-foreground">
          PNG, JPG (5MB max)
        </p>
      </div>
    </div>
  );
}
