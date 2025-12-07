import { useRef, useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { MicrophoneIcon } from "@phosphor-icons/react/dist/csr/Microphone";
import { StopIcon } from "@phosphor-icons/react/dist/csr/Stop";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { PauseIcon } from "@phosphor-icons/react/dist/csr/Pause";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";

const DEFAULT_MAX_DURATION_MS = 10 * 60 * 1000; // 10 minutes

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob, durationMs: number) => Promise<void>;
  existingAudioUrl?: string;
  existingDurationMs?: number;
  maxDurationMs?: number;
  isUploading?: boolean;
  disabled?: boolean;
  className?: string;
}

type RecordingState = "idle" | "recording" | "recorded" | "playing";

export function AudioRecorder({
  onRecordingComplete,
  existingAudioUrl,
  existingDurationMs,
  maxDurationMs = DEFAULT_MAX_DURATION_MS,
  isUploading,
  disabled,
  className,
}: AudioRecorderProps) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startTimeRef = useRef<number>(0);

  const [state, setState] = useState<RecordingState>(
    existingAudioUrl ? "recorded" : "idle"
  );
  const [audioUrl, setAudioUrl] = useState<string | undefined>(existingAudioUrl);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [audioDuration, setAudioDuration] = useState(existingDurationMs || 0);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  // Sync audioUrl and duration with props when they change (after save completes)
  useEffect(() => {
    if (existingAudioUrl && audioUrl?.startsWith("blob:")) {
      // Clean up the blob URL and switch to the saved URL
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(existingAudioUrl);
      if (existingDurationMs) {
        setAudioDuration(existingDurationMs);
      }
    }
  }, [existingAudioUrl, existingDurationMs]);

  // Timer for recording duration
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (state === "recording") {
      interval = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        setElapsedMs(elapsed);

        // Auto-stop at max duration
        if (elapsed >= maxDurationMs) {
          stopRecording();
        }
      }, 100);
    }
    return () => clearInterval(interval);
  }, [state, maxDurationMs]);

  // Playback time tracking
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setPlaybackTime(audio.currentTime * 1000);
    const handleEnded = () => {
      // Set to full duration to show 100% progress
      if (isFinite(audio.duration)) {
        setPlaybackTime(audio.duration * 1000);
      }
      setState("recorded");
    };
    const handleLoadedMetadata = () => {
      // Only use audio.duration if it's a valid finite number
      // Blob URLs often report Infinity for duration
      if (isFinite(audio.duration) && audio.duration > 0) {
        setAudioDuration(audio.duration * 1000);
      }
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, [audioUrl]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioUrl && audioUrl !== existingAudioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, []);

  const startRecording = useCallback(async () => {
    setPermissionError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Try WebM first (best compatibility), fallback to other formats
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "audio/mp4";

      const mediaRecorder = new MediaRecorder(stream, { mimeType });

      audioChunksRef.current = [];
      mediaRecorderRef.current = mediaRecorder;
      startTimeRef.current = Date.now();

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const duration = Date.now() - startTimeRef.current;
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);

        // Clean up previous recording URL if any
        if (audioUrl && audioUrl !== existingAudioUrl) {
          URL.revokeObjectURL(audioUrl);
        }

        setAudioUrl(url);
        setAudioDuration(duration);
        setState("recorded");
        setPlaybackTime(0);

        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };

      mediaRecorder.start(1000); // Collect data every second
      setState("recording");
      setElapsedMs(0);
    } catch (error) {
      console.error("Failed to start recording:", error);
      if (error instanceof DOMException) {
        if (error.name === "NotAllowedError") {
          setPermissionError("Microphone access denied. Please allow microphone access in your browser settings.");
        } else if (error.name === "NotFoundError") {
          setPermissionError("No microphone found. Please connect a microphone and try again.");
        } else {
          setPermissionError("Could not access microphone. Please check your device settings.");
        }
      } else {
        setPermissionError("Failed to start recording. Please try again.");
      }
    }
  }, [audioUrl, existingAudioUrl]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && state === "recording") {
      mediaRecorderRef.current.stop();
    }
  }, [state]);

  const togglePlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (state === "playing") {
      audio.pause();
      setState("recorded");
    } else {
      audio.play();
      setState("playing");
    }
  }, [state]);

  const discardRecording = useCallback(() => {
    // Pause playback if playing
    if (audioRef.current) {
      audioRef.current.pause();
    }

    // Clean up blob URL
    if (audioUrl && audioUrl !== existingAudioUrl) {
      URL.revokeObjectURL(audioUrl);
    }

    setAudioUrl(existingAudioUrl);
    setAudioDuration(existingDurationMs || 0);
    setPlaybackTime(0);
    setState(existingAudioUrl ? "recorded" : "idle");
  }, [audioUrl, existingAudioUrl, existingDurationMs]);

  // Start new recording (replacing existing saved recording)
  const startNewRecording = useCallback(() => {
    // Pause playback if playing
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setPlaybackTime(0);
    setState("idle");
  }, []);

  const handleSave = useCallback(async () => {
    if (!audioUrl || audioUrl === existingAudioUrl) return;

    // Convert blob URL back to blob
    const response = await fetch(audioUrl);
    const blob = await response.blob();

    // Ensure duration is valid (fallback to 0 if not)
    const validDuration = isFinite(audioDuration) && audioDuration > 0 ? audioDuration : 0;
    await onRecordingComplete(blob, validDuration);
  }, [audioUrl, existingAudioUrl, audioDuration, onRecordingComplete]);

  const formatTime = (ms: number) => {
    if (!isFinite(ms) || isNaN(ms) || ms < 0) return "0:00";
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const remainingMs = maxDurationMs - elapsedMs;
  const isNearLimit = remainingMs < 60000; // Last minute warning

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes === 0) return `${seconds} sec`;
    if (seconds === 0) return `${minutes} min`;
    return `${minutes} min ${seconds} sec`;
  };
  const hasNewRecording = audioUrl && audioUrl !== existingAudioUrl;

  return (
    <div className={cn("space-y-3", className)}>
      {audioUrl && <audio ref={audioRef} src={audioUrl} preload="metadata" />}

      {/* Permission Error */}
      {permissionError && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
          <WarningIcon className="size-4 mt-0.5 shrink-0" />
          <span>{permissionError}</span>
        </div>
      )}

      {/* Recording/Playback Controls */}
      <div className="flex items-center gap-3 p-4 rounded-xl border bg-muted/30">
        {state === "idle" && (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                onClick={startRecording}
                disabled={disabled || isUploading}
                className="gap-2"
              >
                <MicrophoneIcon className="size-4" />
                Start Recording
              </Button>
              <span className="text-xs text-muted-foreground">
                Max: {formatDuration(maxDurationMs)}
              </span>
            </div>
            {existingAudioUrl && (
              <Button
                type="button"
                onClick={() => setState("recorded")}
                variant="ghost"
                size="sm"
                disabled={disabled || isUploading}
              >
                Cancel
              </Button>
            )}
          </div>
        )}

        {state === "recording" && (
          <>
            <Button
              type="button"
              onClick={stopRecording}
              variant="destructive"
              className="gap-2"
            >
              <StopIcon className="size-4" weight="fill" />
              Stop
            </Button>
            <div className="flex items-center gap-2">
              <span className="relative flex size-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex size-3 rounded-full bg-red-500" />
              </span>
              <span
                className={cn(
                  "text-sm font-mono tabular-nums",
                  isNearLimit && "text-orange-500 font-medium"
                )}
              >
                {formatTime(elapsedMs)} / {formatTime(maxDurationMs)}
              </span>
            </div>
          </>
        )}

        {(state === "recorded" || state === "playing") && (
          <>
            <Button
              type="button"
              onClick={togglePlayback}
              variant="outline"
              size="icon"
              disabled={disabled || isUploading}
            >
              {state === "playing" ? (
                <PauseIcon className="size-4" weight="fill" />
              ) : (
                <PlayIcon className="size-4" weight="fill" />
              )}
            </Button>

            {/* Progress bar */}
            <div className="flex-1 h-2 rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{
                  width: `${audioDuration > 0 ? (playbackTime / audioDuration) * 100 : 0}%`,
                }}
              />
            </div>

            <span className="text-xs text-muted-foreground font-mono tabular-nums min-w-[70px] text-right">
              {formatTime(playbackTime)} / {formatTime(audioDuration)}
            </span>

            <Button
              type="button"
              onClick={hasNewRecording ? discardRecording : startNewRecording}
              variant="ghost"
              size="icon"
              disabled={disabled || isUploading}
              className="text-muted-foreground hover:text-destructive"
              title={hasNewRecording ? "Discard recording" : "Record new"}
            >
              {hasNewRecording ? (
                <TrashIcon className="size-4" />
              ) : (
                <MicrophoneIcon className="size-4" />
              )}
            </Button>
          </>
        )}
      </div>

      {/* Save Button - only show if new recording */}
      {hasNewRecording && (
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
                Save Recording
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
