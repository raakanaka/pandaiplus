import { useRef, useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { VideoIcon } from "@phosphor-icons/react/dist/csr/Video";
import { StopIcon } from "@phosphor-icons/react/dist/csr/Stop";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { MicrophoneIcon } from "@phosphor-icons/react/dist/csr/Microphone";
import { VideoCameraIcon } from "@phosphor-icons/react/dist/csr/VideoCamera";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { VideoPlayer } from "@/components/ui/video-player";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";

const DEFAULT_MAX_DURATION_MS = 10 * 60 * 1000; // 10 minutes

interface VideoRecorderProps {
  onRecordingComplete: (blob: Blob, durationMs: number) => Promise<void>;
  existingVideoUrl?: string;
  existingDurationMs?: number;
  maxDurationMs?: number;
  isUploading?: boolean;
  disabled?: boolean;
  className?: string;
}

type RecordingState = "idle" | "previewing" | "recording" | "recorded";

export function VideoRecorder({
  onRecordingComplete,
  existingVideoUrl,
  existingDurationMs,
  maxDurationMs = DEFAULT_MAX_DURATION_MS,
  isUploading,
  disabled,
  className,
}: VideoRecorderProps) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoChunksRef = useRef<Blob[]>([]);
  const previewRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startTimeRef = useRef<number>(0);

  const [state, setState] = useState<RecordingState>(
    existingVideoUrl ? "recorded" : "idle"
  );
  const [videoUrl, setVideoUrl] = useState<string | undefined>(existingVideoUrl);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [videoDuration, setVideoDuration] = useState(existingDurationMs || 0);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [showRecordingDialog, setShowRecordingDialog] = useState(false);

  // Device selection state
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedVideoDeviceId, setSelectedVideoDeviceId] = useState<string>("");
  const [selectedAudioDeviceId, setSelectedAudioDeviceId] = useState<string>("");

  // Sync videoUrl and duration with props when they change (after save completes)
  useEffect(() => {
    if (existingVideoUrl && videoUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl(existingVideoUrl);
      if (existingDurationMs) {
        setVideoDuration(existingDurationMs);
      }
    }
  }, [existingVideoUrl, existingDurationMs]);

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

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (videoUrl && videoUrl !== existingVideoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, []);

  // Enumerate available devices
  const enumerateDevices = useCallback(async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter((d) => d.kind === "videoinput");
      const audioInputs = devices.filter((d) => d.kind === "audioinput");
      setVideoDevices(videoInputs);
      setAudioDevices(audioInputs);
      return { videoInputs, audioInputs };
    } catch (error) {
      console.error("Failed to enumerate devices:", error);
      return { videoInputs: [], audioInputs: [] };
    }
  }, []);

  // Get stream with specific devices
  const getStream = useCallback(async (videoDeviceId?: string, audioDeviceId?: string) => {
    const constraints: MediaStreamConstraints = {
      video: videoDeviceId
        ? { deviceId: { exact: videoDeviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
        : { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: audioDeviceId
        ? { deviceId: { exact: audioDeviceId } }
        : true,
    };
    return navigator.mediaDevices.getUserMedia(constraints);
  }, []);

  // Switch to a different video device
  const switchVideoDevice = useCallback(async (deviceId: string) => {
    if (!streamRef.current || state !== "previewing") return;

    try {
      // Stop current video track
      streamRef.current.getVideoTracks().forEach((track) => track.stop());

      // Get new video stream
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } },
      });

      // Replace video track
      const newVideoTrack = newStream.getVideoTracks()[0];
      const audioTrack = streamRef.current.getAudioTracks()[0];

      // Create new combined stream
      const combinedStream = new MediaStream([newVideoTrack, audioTrack]);
      streamRef.current = combinedStream;

      if (previewRef.current) {
        previewRef.current.srcObject = combinedStream;
      }

      setSelectedVideoDeviceId(deviceId);
    } catch (error) {
      console.error("Failed to switch video device:", error);
    }
  }, [state]);

  // Switch to a different audio device
  const switchAudioDevice = useCallback(async (deviceId: string) => {
    if (!streamRef.current || state !== "previewing") return;

    try {
      // Stop current audio track
      streamRef.current.getAudioTracks().forEach((track) => track.stop());

      // Get new audio stream
      const newStream = await navigator.mediaDevices.getUserMedia({
        audio: { deviceId: { exact: deviceId } },
      });

      // Replace audio track
      const newAudioTrack = newStream.getAudioTracks()[0];
      const videoTrack = streamRef.current.getVideoTracks()[0];

      // Create new combined stream
      const combinedStream = new MediaStream([videoTrack, newAudioTrack]);
      streamRef.current = combinedStream;

      if (previewRef.current) {
        previewRef.current.srcObject = combinedStream;
      }

      setSelectedAudioDeviceId(deviceId);
    } catch (error) {
      console.error("Failed to switch audio device:", error);
    }
  }, [state]);

  // Open camera preview dialog without starting recording
  const openCameraPreview = useCallback(async () => {
    setPermissionError(null);
    setShowRecordingDialog(true);

    try {
      // First get stream to trigger permission prompt
      const stream = await getStream(selectedVideoDeviceId || undefined, selectedAudioDeviceId || undefined);
      streamRef.current = stream;

      // After getting permission, enumerate devices
      const { videoInputs, audioInputs } = await enumerateDevices();

      // Set selected device IDs from current stream if not already set
      const currentVideoTrack = stream.getVideoTracks()[0];
      const currentAudioTrack = stream.getAudioTracks()[0];

      if (!selectedVideoDeviceId && currentVideoTrack) {
        const settings = currentVideoTrack.getSettings();
        if (settings.deviceId) {
          setSelectedVideoDeviceId(settings.deviceId);
        } else if (videoInputs.length > 0) {
          setSelectedVideoDeviceId(videoInputs[0].deviceId);
        }
      }

      if (!selectedAudioDeviceId && currentAudioTrack) {
        const settings = currentAudioTrack.getSettings();
        if (settings.deviceId) {
          setSelectedAudioDeviceId(settings.deviceId);
        } else if (audioInputs.length > 0) {
          setSelectedAudioDeviceId(audioInputs[0].deviceId);
        }
      }

      // Wait for the dialog to render, then attach stream to preview
      setTimeout(() => {
        if (previewRef.current) {
          previewRef.current.srcObject = stream;
          previewRef.current.play().catch(console.error);
        }
      }, 100);

      setState("previewing");
    } catch (error) {
      console.error("Failed to access camera:", error);
      setShowRecordingDialog(false);
      if (error instanceof DOMException) {
        if (error.name === "NotAllowedError") {
          setPermissionError("Camera and microphone access denied. Please allow access in your browser settings.");
        } else if (error.name === "NotFoundError") {
          setPermissionError("No camera found. Please connect a camera and try again.");
        } else {
          setPermissionError("Could not access camera. Please check your device settings.");
        }
      } else {
        setPermissionError("Failed to access camera. Please try again.");
      }
    }
  }, [getStream, enumerateDevices, selectedVideoDeviceId, selectedAudioDeviceId]);

  // Start actual recording (called from preview state)
  const startRecording = useCallback(() => {
    if (!streamRef.current) return;

    const stream = streamRef.current;

    // Try VP9 first, then VP8, then fallback
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
      ? "video/webm;codecs=vp9,opus"
      : MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
        ? "video/webm;codecs=vp8,opus"
        : MediaRecorder.isTypeSupported("video/webm")
          ? "video/webm"
          : "video/mp4";

    const mediaRecorder = new MediaRecorder(stream, { mimeType });

    videoChunksRef.current = [];
    mediaRecorderRef.current = mediaRecorder;
    startTimeRef.current = Date.now();

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        videoChunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const duration = Date.now() - startTimeRef.current;
      const blob = new Blob(videoChunksRef.current, { type: mimeType });
      const url = URL.createObjectURL(blob);

      // Clean up previous recording URL if any
      if (videoUrl && videoUrl !== existingVideoUrl) {
        URL.revokeObjectURL(videoUrl);
      }

      // Stop preview
      if (previewRef.current) {
        previewRef.current.srcObject = null;
      }

      setVideoUrl(url);
      setVideoDuration(duration);
      setState("recorded");
      setShowRecordingDialog(false);

      // Stop all tracks
      stream.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };

    mediaRecorder.start(1000);
    setState("recording");
    setElapsedMs(0);
  }, [videoUrl, existingVideoUrl]);

  // Cancel preview and close dialog
  const cancelPreview = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (previewRef.current) {
      previewRef.current.srcObject = null;
    }
    setShowRecordingDialog(false);
    setState(existingVideoUrl ? "recorded" : "idle");
  }, [existingVideoUrl]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && state === "recording") {
      mediaRecorderRef.current.stop();
    }
  }, [state]);

  const discardRecording = useCallback(() => {
    // Clean up blob URL
    if (videoUrl && videoUrl !== existingVideoUrl) {
      URL.revokeObjectURL(videoUrl);
    }

    setVideoUrl(existingVideoUrl);
    setVideoDuration(existingDurationMs || 0);
    setState(existingVideoUrl ? "recorded" : "idle");
  }, [videoUrl, existingVideoUrl, existingDurationMs]);

  const startNewRecording = useCallback(() => {
    setState("idle");
  }, []);

  const handleSave = useCallback(async () => {
    if (!videoUrl || videoUrl === existingVideoUrl) return;

    const response = await fetch(videoUrl);
    const blob = await response.blob();

    const validDuration = isFinite(videoDuration) && videoDuration > 0 ? videoDuration : 0;
    await onRecordingComplete(blob, validDuration);
  }, [videoUrl, existingVideoUrl, videoDuration, onRecordingComplete]);

  const formatTime = (ms: number) => {
    if (!isFinite(ms) || isNaN(ms) || ms < 0) return "0:00";
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes === 0) return `${seconds} sec`;
    if (seconds === 0) return `${minutes} min`;
    return `${minutes} min ${seconds} sec`;
  };

  const remainingMs = maxDurationMs - elapsedMs;
  const isNearLimit = remainingMs < 60000;
  const hasNewRecording = videoUrl && videoUrl !== existingVideoUrl;

  return (
    <div className={cn("space-y-3", className)}>
      {/* Permission Error */}
      {permissionError && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
          <WarningIcon className="size-4 mt-0.5 shrink-0" />
          <span>{permissionError}</span>
        </div>
      )}

      {/* Idle State - Empty placeholder */}
      {state === "idle" && !permissionError && (
        <div className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl bg-secondary border border-primary/15 aspect-video max-w-md">
          <VideoIcon className="size-10 text-muted-foreground" />
          <div className="text-center">
            <Button
              type="button"
              onClick={openCameraPreview}
              disabled={disabled || isUploading}
              className="gap-2"
            >
              <VideoIcon className="size-4" />
              Record Video
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              Max: {formatDuration(maxDurationMs)}
            </p>
          </div>
          {existingVideoUrl && (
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

      {/* Recorded State - Use VideoPlayer for full controls */}
      {state === "recorded" && videoUrl && (
        <div className="space-y-3">
          <div className="max-w-md">
            <VideoPlayer src={videoUrl} />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={hasNewRecording ? discardRecording : startNewRecording}
              variant="outline"
              size="sm"
              disabled={disabled || isUploading}
              className="gap-2"
            >
              {hasNewRecording ? (
                <>
                  <TrashIcon className="size-4" />
                  Discard
                </>
              ) : (
                <>
                  <VideoIcon className="size-4" />
                  Re-record
                </>
              )}
            </Button>

            {hasNewRecording && (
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
            )}
          </div>
        </div>
      )}

      {/* Recording Dialog - Not closable while recording */}
      <Dialog
        open={showRecordingDialog}
        onOpenChange={(open) => {
          // Only allow closing if not recording
          if (!open && state !== "recording") {
            cancelPreview();
          }
        }}
      >
        <DialogContent
          className="max-w-2xl p-3 gap-3"
          onPointerDownOutside={(e) => {
            // Prevent closing on backdrop click while recording
            if (state === "recording") {
              e.preventDefault();
            }
          }}
          onEscapeKeyDown={(e) => {
            // Prevent closing on escape while recording
            if (state === "recording") {
              e.preventDefault();
            }
          }}
          hideCloseButton={state === "recording"}
        >
          {/* Camera Preview with rounded corners */}
          <div className="relative bg-black aspect-video rounded-lg overflow-hidden">
            <video
              ref={previewRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />

            {/* Recording State - Show recording indicator overlay */}
            {state === "recording" && (
              <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm text-white text-sm">
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-red-500" />
                </span>
                <span className={cn("font-mono tabular-nums", isNearLimit && "text-orange-400")}>
                  {formatTime(elapsedMs)} / {formatTime(maxDurationMs)}
                </span>
              </div>
            )}
          </div>

          {/* Preview State - Controls below video */}
          {state === "previewing" && (
            <div className="flex items-center justify-between gap-3">
              {/* Device Selection */}
              <div className="flex items-center gap-2">
                {videoDevices.length > 0 && (
                  <Select
                    value={selectedVideoDeviceId}
                    onValueChange={switchVideoDevice}
                  >
                    <SelectTrigger className="w-[140px] h-9 text-xs">
                      <VideoCameraIcon className="size-3.5 mr-1.5 shrink-0 text-muted-foreground" />
                      <span className="truncate">
                        {videoDevices.find(d => d.deviceId === selectedVideoDeviceId)?.label?.split(' ').slice(0, 2).join(' ') || 'Camera'}
                      </span>
                    </SelectTrigger>
                    <SelectContent>
                      {videoDevices.map((device, index) => (
                        <SelectItem key={device.deviceId} value={device.deviceId}>
                          {device.label || `Camera ${index + 1}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {audioDevices.length > 0 && (
                  <Select
                    value={selectedAudioDeviceId}
                    onValueChange={switchAudioDevice}
                  >
                    <SelectTrigger className="w-[140px] h-9 text-xs">
                      <MicrophoneIcon className="size-3.5 mr-1.5 shrink-0 text-muted-foreground" />
                      <span className="truncate">
                        {audioDevices.find(d => d.deviceId === selectedAudioDeviceId)?.label?.split(' ').slice(0, 2).join(' ') || 'Microphone'}
                      </span>
                    </SelectTrigger>
                    <SelectContent>
                      {audioDevices.map((device, index) => (
                        <SelectItem key={device.deviceId} value={device.deviceId}>
                          {device.label || `Microphone ${index + 1}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground mr-2">
                  Max: {formatDuration(maxDurationMs)}
                </span>
                <Button
                  type="button"
                  onClick={cancelPreview}
                  variant="outline"
                  size="sm"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={startRecording}
                  variant="destructive"
                  size="sm"
                  className="gap-2"
                >
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex size-2 rounded-full bg-white" />
                  </span>
                  Start Recording
                </Button>
              </div>
            </div>
          )}

          {/* Recording State - Stop button below video */}
          {state === "recording" && (
            <div className="flex justify-center">
              <Button
                type="button"
                onClick={stopRecording}
                variant="destructive"
                className="gap-2"
              >
                <StopIcon className="size-4" weight="fill" />
                Stop Recording
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
