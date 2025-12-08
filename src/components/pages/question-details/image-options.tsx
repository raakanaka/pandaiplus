import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Image } from "@/components/ui/image";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { ImageIcon } from "@phosphor-icons/react/dist/csr/Image";
import { toast } from "sonner";
import { nanoid } from "nanoid";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn, getErrorMessage } from "@/lib/utils";
import type { DataModel } from "@convex/_generated/dataModel";
import type { MediaType } from "@/components/shared/editor/editor.media-upload";
import LayoutTransition from "@/components/layout/layout-transition";

export const ImageOptions = ({
  value,
  onChange,
  allowMultipleAnswers,
  isDisabled = false,
  onImageUpload,
  onAutoSave,
}: {
  value: DataModel["question"]["document"]["options"];
  onChange: (options: DataModel["question"]["document"]["options"]) => void;
  allowMultipleAnswers: boolean;
  isDisabled?: boolean;
  onImageUpload: (file: File, mediaType: MediaType) => Promise<string>;
  onAutoSave?: (options: NonNullable<DataModel["question"]["document"]["options"]>) => Promise<void>;
}) => {
  // Track if any upload is in progress
  const [isUploading, setIsUploading] = useState(false);

  // Use refs to always have access to the latest values in async callbacks
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const valueRef = useRef(value);
  valueRef.current = value;

  const onAutoSaveRef = useRef(onAutoSave);
  onAutoSaveRef.current = onAutoSave;

  const onChangeOption = useCallback((
    optionId: string,
    updates: Partial<NonNullable<DataModel["question"]["document"]["options"]>[number]>
  ) => {
    const currentValue = valueRef.current;
    if (!currentValue) return;
    onChangeRef.current(currentValue.map((item) => (item.id === optionId ? { ...item, ...updates } : item)));
  }, []);

  // Calculate validation states
  const correctOptionsCount =
    value?.filter((option) => option.isCorrect)?.length || 0;
  const hasNoCorrectOption = correctOptionsCount === 0;
  const allOptionsCorrect =
    value && value.length > 0 && correctOptionsCount === value.length;
  const optionsWithoutImages = value?.filter((option) => !option.mediaUrl);
  const hasTooFewOptions = value && value.length < 2;

  const maxOptions = 5;

  if (!value) return null;

  return (
    <LayoutTransition className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        {value.map((option, i) => (
          <ImageOptionItem
            key={option.id}
            option={option}
            index={i}
            onChange={(updates) => {
              if (isDisabled) return;
              onChangeOption(option.id, updates);
            }}
            onClickCorrect={() => {
              if (isDisabled) return;
              if (!allowMultipleAnswers) {
                // For single answer, clear all and set this one
                onChange(
                  value.map((item) => ({
                    ...item,
                    isCorrect: item.id === option.id ? !option.isCorrect : false,
                  }))
                );
              } else {
                onChangeOption(option.id, { isCorrect: !option.isCorrect });
              }
            }}
            onDelete={() => {
              if (isDisabled) return;
              onChange(value.filter((item) => item.id !== option.id));
            }}
            isDisabled={isDisabled || isUploading}
            isUploading={isUploading}
            onImageUpload={async (file) => {
              setIsUploading(true);
              try {
                const url = await onImageUpload(file, "image");

                // Get latest value and create updated options
                const currentValue = valueRef.current;
                if (!currentValue) return;

                const newOptions = currentValue.map((item) =>
                  item.id === option.id
                    ? { ...item, mediaUrl: url, mediaType: "image" }
                    : item
                );

                // Update form state
                onChangeRef.current(newOptions);

                // Auto-save to database
                if (onAutoSaveRef.current) {
                  await onAutoSaveRef.current(newOptions);
                }
              } catch (error) {
                toast.error(getErrorMessage(error, "Failed to upload image"));
              } finally {
                setIsUploading(false);
              }
            }}
          />
        ))}
      </div>

      {/* Add Option Button */}
      {!isDisabled && value && value.length < maxOptions && (
        <div className="mx-auto">
          <Button
            variant="outline"
            className="w-max border-dashed"
            onClick={() => {
              if (value.length < maxOptions) {
                const newOption = {
                  id: nanoid(5),
                  text: "",
                  isCorrect: false,
                  mediaUrl: undefined,
                  mediaType: undefined,
                };
                onChange([...value, newOption]);
              }
            }}
          >
            <PlusIcon className="mr-2" />
            Add Option
          </Button>
        </div>
      )}

      {/* Validation warnings */}
      {hasNoCorrectOption && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          At least one option must be marked as correct
        </div>
      )}
      {allowMultipleAnswers && allOptionsCorrect && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          Not all options should be marked as correct
        </div>
      )}
      {optionsWithoutImages && optionsWithoutImages.length > 0 && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          All options must have an image
        </div>
      )}
      {hasTooFewOptions && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          At least two options are required
        </div>
      )}
    </LayoutTransition>
  );
};

const ImageOptionItem = ({
  option,
  index,
  onChange,
  onClickCorrect,
  onDelete,
  isDisabled = false,
  isUploading = false,
  onImageUpload,
}: {
  option: NonNullable<DataModel["question"]["document"]["options"]>[number];
  index: number;
  onChange: (
    updates: Partial<NonNullable<DataModel["question"]["document"]["options"]>[number]>
  ) => void;
  onClickCorrect?: () => void;
  onDelete: () => void;
  isDisabled?: boolean;
  isUploading?: boolean;
  onImageUpload: (file: File) => Promise<void>;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be less than 10MB");
      return;
    }

    await onImageUpload(file);
    e.target.value = "";
  };

  const hasImage = !!option.mediaUrl;

  return (
    <div
      className={cn(
        "flex flex-col rounded-lg border-2 p-3 transition-colors",
        option.isCorrect
          ? "border-success bg-success/5"
          : "border-border hover:border-muted-foreground/50",
        !hasImage && "border-dashed border-destructive/50"
      )}
    >
      {/* Image upload area */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelect}
        disabled={isDisabled || isUploading}
      />

      <div
        className={cn(
          "relative aspect-[4/3] w-full rounded-md overflow-hidden bg-muted/30",
          !isDisabled && "cursor-pointer hover:bg-muted/50",
          isUploading && "opacity-50"
        )}
        onClick={() => {
          if (!isDisabled && !isUploading) {
            fileInputRef.current?.click();
          }
        }}
      >
        {hasImage ? (
          <Image
            src={option.mediaUrl!}
            alt={option.text || `Option ${index + 1}`}
            width={300}
            height={225}
            fit="contain"
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            {isUploading ? (
              <CircleNotchIcon className="h-8 w-8 animate-spin" />
            ) : (
              <>
                <ImageIcon className="h-8 w-8 mb-2" />
                <span className="text-sm">Click to upload</span>
              </>
            )}
          </div>
        )}

        {/* Replace image overlay */}
        {hasImage && !isDisabled && !isUploading && (
          <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-white text-sm font-medium">Replace image</span>
          </div>
        )}
      </div>

      {/* Bottom row: Correct button, Caption input, Delete button */}
      <div className="flex items-center gap-2 mt-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              className="h-8 w-8 shrink-0"
              variant={option.isCorrect ? "success" : "secondary"}
              onClick={onClickCorrect}
              disabled={isDisabled}
            >
              {option.isCorrect ? (
                <CheckIcon weight="bold" className="h-4 w-4" />
              ) : (
                <span className="text-xs font-medium">
                  {String.fromCharCode(65 + index)}
                </span>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {option.isCorrect
              ? "This is the correct answer"
              : "Click to mark as correct answer"}
          </TooltipContent>
        </Tooltip>

        <Input
          placeholder="Caption (optional)"
          className="h-8 text-sm flex-1"
          value={option.text}
          onChange={(e) => {
            if (isDisabled) return;
            onChange({ text: e.target.value });
          }}
          disabled={isDisabled}
        />

        {!isDisabled && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                className="h-8 w-8 shrink-0"
                variant="ghost"
                onClick={onDelete}
              >
                <TrashIcon className="h-4 w-4 text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete option</TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  );
};
