import { useCallback, useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { UploadIcon } from "@phosphor-icons/react/dist/csr/Upload";
import { FileIcon } from "@phosphor-icons/react/dist/csr/File";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { DownloadIcon } from "@phosphor-icons/react/dist/csr/Download";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";

interface FileUploaderProps {
  onFileUpload: (file: File) => Promise<void>;
  existingFileUrl?: string;
  existingFileMetadata?: { name: string; size: number; extension: string };
  isUploading?: boolean;
  maxSize?: number; // in bytes, default 10MB
  disabled?: boolean;
  className?: string;
}

export function FileUploader({
  onFileUpload,
  existingFileUrl,
  existingFileMetadata,
  isUploading,
  maxSize = 10 * 1024 * 1024,
  disabled,
  className,
}: FileUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const maxSizeMB = Math.round(maxSize / (1024 * 1024));

  const validateFile = useCallback(
    (file: File): string | null => {
      if (file.size > maxSize) {
        return `File is too large. Maximum size is ${maxSizeMB}MB.`;
      }
      return null;
    },
    [maxSize, maxSizeMB]
  );

  const handleFileSelect = useCallback(
    (file: File) => {
      setError(null);
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
      setSelectedFile(file);
    },
    [validateFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFileSelect(files[0]);
      }
    },
    [handleFileSelect]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFileSelect(files[0]);
      }
      // Reset input value to allow selecting the same file again
      e.target.value = "";
    },
    [handleFileSelect]
  );

  const handleSave = useCallback(async () => {
    if (!selectedFile) return;
    setError(null);
    try {
      await onFileUpload(selectedFile);
      setSelectedFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload file");
    }
  }, [selectedFile, onFileUpload]);

  const handleDiscard = useCallback(() => {
    setSelectedFile(null);
    setError(null);
  }, []);

  const handleBrowseClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const hasNewFile = selectedFile !== null;
  const hasExistingFile = existingFileUrl && existingFileMetadata;
  const displayFile = selectedFile
    ? { name: selectedFile.name, size: selectedFile.size }
    : existingFileMetadata;

  return (
    <div className={cn("space-y-3", className)}>
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled || isUploading}
      />

      {/* Error display */}
      {error && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
          <WarningIcon className="size-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Drop zone - show when no file selected and no existing file, or when replacing */}
      {!hasNewFile && !hasExistingFile && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleBrowseClick}
          className={cn(
            "flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed cursor-pointer transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30",
            (disabled || isUploading) && "opacity-50 cursor-not-allowed"
          )}
        >
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-muted">
            <UploadIcon className="size-6 text-muted-foreground" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium">
              {isDragging ? "Drop file here" : "Click to upload or drag and drop"}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Maximum file size: {maxSizeMB}MB
            </p>
          </div>
        </div>
      )}

      {/* File display - show when file is selected or uploaded */}
      {(hasNewFile || hasExistingFile) && displayFile && (
        <div className="flex items-center gap-3 p-4 rounded-xl border bg-muted/30">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted shrink-0">
            <FileIcon className="size-5 text-muted-foreground" />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{displayFile.name}</p>
            <p className="text-xs text-muted-foreground">
              {formatFileSize(displayFile.size)}
              {hasNewFile && (
                <span className="ml-2 text-orange-500">Not saved</span>
              )}
              {!hasNewFile && hasExistingFile && (
                <span className="ml-2 text-green-600">Uploaded</span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-1">
            {/* Download button for existing file */}
            {!hasNewFile && hasExistingFile && existingFileUrl && (
              <a
                href={existingFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={existingFileMetadata.name}
                className={cn(
                  "inline-flex items-center justify-center size-9 rounded-lg",
                  "hover:bg-muted text-muted-foreground hover:text-primary transition-colors",
                  (disabled || isUploading) && "pointer-events-none opacity-50"
                )}
              >
                <DownloadIcon className="size-4" />
              </a>
            )}

            {/* Replace/Delete button */}
            <Button
              type="button"
              onClick={hasNewFile ? handleDiscard : handleBrowseClick}
              variant="ghost"
              size="icon"
              disabled={disabled || isUploading}
              className="text-muted-foreground hover:text-destructive"
              title={hasNewFile ? "Discard file" : "Replace file"}
            >
              {hasNewFile ? (
                <TrashIcon className="size-4" />
              ) : (
                <UploadIcon className="size-4" />
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Save Button - only show if new file selected */}
      {hasNewFile && (
        <div className="flex justify-end">
          <Button
            type="button"
            onClick={handleSave}
            disabled={disabled || isUploading}
            size="sm"
          >
            {isUploading ? (
              <>
                <CircleNotchIcon className="size-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <CheckIcon className="size-4 mr-2" />
                Save File
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
