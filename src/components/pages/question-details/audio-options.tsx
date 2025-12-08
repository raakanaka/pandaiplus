import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AudioPlayer } from "@/components/ui/audio-player";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { SpeakerSimpleHighIcon } from "@phosphor-icons/react/dist/csr/SpeakerSimpleHigh";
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

export const AudioOptions = ({
  value,
  onChange,
  allowMultipleAnswers,
  isDisabled = false,
  onAudioUpload,
  onAutoSave,
}: {
  value: DataModel["question"]["document"]["options"];
  onChange: (options: DataModel["question"]["document"]["options"]) => void;
  allowMultipleAnswers: boolean;
  isDisabled?: boolean;
  onAudioUpload: (file: File, mediaType: MediaType) => Promise<string>;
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
  const optionsWithoutAudio = value?.filter((option) => !option.mediaUrl);
  const hasTooFewOptions = value && value.length < 2;

  const maxOptions = 5;

  if (!value) return null;

  return (
    <LayoutTransition className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        {value.map((option, i) => (
          <AudioOptionItem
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
            onAudioUpload={async (file) => {
              setIsUploading(true);
              try {
                const url = await onAudioUpload(file, "audio");

                // Get latest value and create updated options
                const currentValue = valueRef.current;
                if (!currentValue) return;

                const newOptions = currentValue.map((item) =>
                  item.id === option.id
                    ? { ...item, mediaUrl: url, mediaType: "audio" }
                    : item
                );

                // Update form state
                onChangeRef.current(newOptions);

                // Auto-save to database
                if (onAutoSaveRef.current) {
                  await onAutoSaveRef.current(newOptions);
                }
              } catch (error) {
                toast.error(getErrorMessage(error, "Failed to upload audio"));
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
      {optionsWithoutAudio && optionsWithoutAudio.length > 0 && (
        <div className="text-sm text-warning-foreground bg-warning p-2 rounded-md">
          All options must have an audio file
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

const AudioOptionItem = ({
  option,
  index,
  onChange,
  onClickCorrect,
  onDelete,
  isDisabled = false,
  isUploading = false,
  onAudioUpload,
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
  onAudioUpload: (file: File) => Promise<void>;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("audio/")) {
      toast.error("Please select an audio file");
      return;
    }

    // Validate file size (50MB)
    if (file.size > 50 * 1024 * 1024) {
      toast.error("Audio file must be less than 50MB");
      return;
    }

    await onAudioUpload(file);
    e.target.value = "";
  };

  const hasAudio = !!option.mediaUrl;

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border-2 p-3 transition-colors",
        option.isCorrect
          ? "border-success bg-success/5"
          : "border-border hover:border-muted-foreground/50",
        !hasAudio && "border-dashed border-destructive/50"
      )}
    >
      {/* Correct answer button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size="icon"
            className="h-10 w-10 shrink-0"
            variant={option.isCorrect ? "success" : "secondary"}
            onClick={onClickCorrect}
            disabled={isDisabled}
          >
            {option.isCorrect ? (
              <CheckIcon weight="bold" className="h-5 w-5" />
            ) : (
              <span className="text-sm font-medium">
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

      {/* Audio player / upload area */}
      <div className="flex-1 flex items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={handleFileSelect}
          disabled={isDisabled || isUploading}
        />

        {hasAudio ? (
          <div className="flex-1 flex items-center gap-3">
            <AudioPlayer src={option.mediaUrl!} className="flex-1" />
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isDisabled || isUploading}
            >
              Replace
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            className="flex-1 h-12 border-dashed"
            onClick={() => fileInputRef.current?.click()}
            disabled={isDisabled || isUploading}
          >
            {isUploading ? (
              <CircleNotchIcon className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <SpeakerSimpleHighIcon className="h-5 w-5 mr-2" />
            )}
            {isUploading ? "Uploading..." : "Upload audio"}
          </Button>
        )}
      </div>

      {/* Caption input */}
      <Input
        placeholder="Label (optional)"
        className="h-10 w-40 text-sm"
        value={option.text}
        onChange={(e) => {
          if (isDisabled) return;
          onChange({ text: e.target.value });
        }}
        disabled={isDisabled}
      />

      {/* Delete button */}
      {!isDisabled && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              className="h-10 w-10 shrink-0"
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
  );
};
