import { useEffect, useRef } from "react";
import { useQuery } from "convex/react";
import { toast } from "sonner";
import { AudioRecorder } from "@/components/ui/audio-recorder";
import { VideoRecorder } from "@/components/ui/video-recorder";
import { FileUploader } from "@/components/ui/file-uploader";
import { useParticipantAudioUpload } from "@/hooks/use-participant-audio-upload";
import { useParticipantVideoUpload } from "@/hooks/use-participant-video-upload";
import { useParticipantFileUpload } from "@/hooks/use-participant-file-upload";
import { getErrorMessage } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { WithSaveState } from "./types";

interface AudioResponseAnswerProps extends WithSaveState {
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  maxDurationMs?: number;
}

export function AudioResponseAnswer({
  questionId,
  testAttemptId,
  maxDurationMs,
  onSaveStateChange,
}: AudioResponseAnswerProps) {
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId });
  const answer = answers?.find(a => a.questionId === questionId);

  const { uploadAudio, isUploading } = useParticipantAudioUpload({ testAttemptId, questionId });

  const handleRecordingComplete = async (blob: Blob, durationMs: number) => {
    try {
      await uploadAudio(blob, durationMs);
      onSaveStateChange?.(true);
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
      savedTimeoutRef.current = setTimeout(() => onSaveStateChange?.(false), 1500);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to save audio recording"));
    }
  };

  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
    };
  }, []);

  return (
    <div className="mt-2">
      <AudioRecorder
        onRecordingComplete={handleRecordingComplete}
        existingAudioUrl={answer?.answerMediaUrl}
        existingDurationMs={answer?.answerMediaMetadata?.durationMs}
        maxDurationMs={maxDurationMs}
        isUploading={isUploading}
      />
    </div>
  );
}

interface VideoResponseAnswerProps extends WithSaveState {
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
  maxDurationMs?: number;
}

export function VideoResponseAnswer({
  questionId,
  testAttemptId,
  maxDurationMs,
  onSaveStateChange,
}: VideoResponseAnswerProps) {
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId });
  const answer = answers?.find(a => a.questionId === questionId);

  const { uploadVideo, isUploading } = useParticipantVideoUpload({ testAttemptId, questionId });

  const handleRecordingComplete = async (blob: Blob, durationMs: number) => {
    try {
      await uploadVideo(blob, durationMs);
      onSaveStateChange?.(true);
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
      savedTimeoutRef.current = setTimeout(() => onSaveStateChange?.(false), 1500);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to save video recording"));
    }
  };

  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
    };
  }, []);

  return (
    <div className="mt-2">
      <VideoRecorder
        onRecordingComplete={handleRecordingComplete}
        existingVideoUrl={answer?.answerMediaUrl}
        existingDurationMs={answer?.answerMediaMetadata?.durationMs}
        maxDurationMs={maxDurationMs}
        isUploading={isUploading}
      />
    </div>
  );
}

interface FileUploadAnswerProps extends WithSaveState {
  questionId: Id<"question">;
  testAttemptId: Id<"testAttempt">;
}

export function FileUploadAnswer({
  questionId,
  testAttemptId,
  onSaveStateChange,
}: FileUploadAnswerProps) {
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const answers = useQuery(api.participant.testAttemptAnswer.getByAttemptId, { testAttemptId });
  const answer = answers?.find(a => a.questionId === questionId);

  const { uploadFile, isUploading } = useParticipantFileUpload({ testAttemptId, questionId });

  const maxSizeData = useQuery(api.participant.answerMedia.getFileUploadMaxSize, { testAttemptId });
  const maxSize = maxSizeData?.maxFileSize;

  const handleFileUpload = async (file: File) => {
    try {
      await uploadFile(file);
      onSaveStateChange?.(true);
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
      savedTimeoutRef.current = setTimeout(() => onSaveStateChange?.(false), 1500);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to upload file"));
    }
  };

  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
    };
  }, []);

  return (
    <div className="mt-2">
      <FileUploader
        onFileUpload={handleFileUpload}
        existingFileUrl={answer?.answerMediaUrl}
        existingFileMetadata={
          answer?.answerMediaMetadata
            ? {
                name: answer.answerMediaMetadata.name,
                size: answer.answerMediaMetadata.size,
                extension: answer.answerMediaMetadata.extension,
              }
            : undefined
        }
        isUploading={isUploading}
        maxSize={maxSize}
      />
    </div>
  );
}
