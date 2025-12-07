import { cn } from "@/lib/utils";
import { UploadIcon } from "@phosphor-icons/react/dist/csr/Upload";
import { MicrophoneIcon } from "@phosphor-icons/react/dist/csr/Microphone";
import { VideoIcon } from "@phosphor-icons/react/dist/csr/Video";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import type { QuestionType } from "@/lib/question-type";

interface ParticipantPreviewProps {
  questionType: QuestionType;
  maxDurationSeconds?: number;
  likertScalePoints?: number;
  likertLabels?: string[];
  className?: string;
}

// Helper to format duration in seconds to a human-readable string
const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes === 0) return `${secs} sec`;
  if (secs === 0) return `${minutes} min`;
  return `${minutes} min ${secs} sec`;
};

/**
 * Shows a preview of what participants will see for this question type
 */
export function ParticipantPreview({
  questionType,
  maxDurationSeconds,
  likertScalePoints,
  likertLabels,
  className,
}: ParticipantPreviewProps) {
  if (!shouldShowPreview(questionType)) {
    return null;
  }

  return (
    <div className={cn("mt-6", className)}>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-sm font-medium text-muted-foreground">
          Participant View
        </span>
        <Separator className="flex-1" />
      </div>

        <PreviewUI
          questionType={questionType}
          maxDurationSeconds={maxDurationSeconds}
          likertScalePoints={likertScalePoints}
          likertLabels={likertLabels}
        />
    </div>
  );
}

function shouldShowPreview(questionType: QuestionType): boolean {
  return ["file-upload", "audio-response", "video-response", "text-field", "likert-scale"].includes(questionType);
}

function PreviewUI({
  questionType,
  maxDurationSeconds,
  likertScalePoints,
  likertLabels,
}: {
  questionType: QuestionType;
  maxDurationSeconds?: number;
  likertScalePoints?: number;
  likertLabels?: string[];
}) {
  switch (questionType) {
    case "file-upload":
      return <FileUploadPreview />;
    case "audio-response":
      return <AudioRecorderPreview maxDurationSeconds={maxDurationSeconds} />;
    case "video-response":
      return <VideoRecorderPreview maxDurationSeconds={maxDurationSeconds} />;
    case "text-field":
      return <TextFieldPreview />;
    case "likert-scale":
      return <LikertScalePreview scalePoints={likertScalePoints} labels={likertLabels} />;
    default:
      return null;
  }
}

function FileUploadPreview() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 p-6 rounded-xl border-2 border-dashed border-muted-foreground/20 bg-muted/50">
      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted">
        <UploadIcon className="size-5 text-muted-foreground" />
      </div>
      <p className="text-sm text-muted-foreground">
        Click to upload or drag and drop
      </p>
      <p className="text-xs text-muted-foreground/60">
        Max size based on plan
      </p>
    </div>
  );
}

function AudioRecorderPreview({ maxDurationSeconds }: { maxDurationSeconds?: number }) {
  const duration = maxDurationSeconds ?? 600; // Default 10 min

  return (
    <div className="flex items-center gap-3 p-4 rounded-xl border bg-muted/50">
      <button
        type="button"
        disabled
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary text-sm font-medium cursor-not-allowed"
      >
        <MicrophoneIcon className="size-4" />
        Start Recording
      </button>
      <span className="text-xs text-muted-foreground">
        Max: {formatDuration(duration)}
      </span>
    </div>
  );
}

function VideoRecorderPreview({ maxDurationSeconds }: { maxDurationSeconds?: number }) {
  const duration = maxDurationSeconds ?? 600; // Default 10 min

  return (
    <div className="flex items-center gap-3 p-4 rounded-xl border bg-muted/50">
      <div className="flex items-center justify-center w-16 h-12 rounded-lg bg-muted/50 border border-dashed border-muted-foreground/20">
        <VideoIcon className="size-5 text-muted-foreground" />
      </div>
      <div className="flex flex-col gap-1">
        <button
          type="button"
          disabled
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary text-sm font-medium cursor-not-allowed"
        >
          <VideoIcon className="size-4" />
          Start Recording
        </button>
        <span className="text-xs text-muted-foreground">
          Max: {formatDuration(duration)}
        </span>
      </div>
    </div>
  );
}

function TextFieldPreview() {
  return (
    <div className="rounded-xl border bg-muted/50 p-4">
      <div className="w-full min-h-[80px] rounded-lg border bg-background/50 p-3">
        <p className="text-sm text-muted-foreground/50 italic">
          Type your answer here...
        </p>
      </div>
    </div>
  );
}

// Default Likert scale labels
const DEFAULT_LIKERT_LABELS: Record<number, string[]> = {
  3: ["Disagree", "Neutral", "Agree"],
  4: ["Strongly Disagree", "Disagree", "Agree", "Strongly Agree"],
  5: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"],
  7: ["Strongly Disagree", "Disagree", "Somewhat Disagree", "Neutral", "Somewhat Agree", "Agree", "Strongly Agree"],
};

function LikertScalePreview({ scalePoints = 5, labels }: { scalePoints?: number; labels?: string[] }) {
  const currentLabels = labels || DEFAULT_LIKERT_LABELS[scalePoints] || Array.from({ length: scalePoints }, (_, i) => `${i + 1}`);

  return (
    <div className="py-2">
      <div className="flex gap-2">
        {currentLabels.map((label, index) => (
          <Button
            key={index}
            type="button"
            variant="secondary"
            size="sm"
            rounded
            disabled
            className="cursor-not-allowed opacity-70"
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}
