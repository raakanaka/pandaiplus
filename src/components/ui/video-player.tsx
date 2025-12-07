import { useRef, useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { PauseIcon } from "@phosphor-icons/react/dist/csr/Pause";
import { SpeakerHighIcon } from "@phosphor-icons/react/dist/csr/SpeakerHigh";
import { SpeakerXIcon } from "@phosphor-icons/react/dist/csr/SpeakerX";
import { ArrowsOutIcon } from "@phosphor-icons/react/dist/csr/ArrowsOut";
import { ArrowsInIcon } from "@phosphor-icons/react/dist/csr/ArrowsIn";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface VideoPlayerProps {
  src: string;
  className?: string;
  poster?: string;
}

/**
 * Custom video player component with minimal, clean design
 */
export const VideoPlayer = ({ src, className, poster }: VideoPlayerProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [sharedTime, setSharedTime] = useState(0);
  const [wasPlaying, setWasPlaying] = useState(false);

  const handleExpand = (currentTime: number, isPlaying: boolean) => {
    setSharedTime(currentTime);
    setWasPlaying(isPlaying);
    setIsExpanded(true);
  };

  const handleCollapse = (currentTime: number) => {
    setSharedTime(currentTime);
    setIsExpanded(false);
  };

  return (
    <>
      <VideoPlayerInner
        src={src}
        poster={poster}
        className={className}
        onExpand={handleExpand}
        initialTime={!isExpanded ? sharedTime : undefined}
      />

      {/* Expanded Dialog */}
      <Dialog open={isExpanded} onOpenChange={(open) => !open && setIsExpanded(false)}>
        <DialogContent className="max-w-6xl p-0 bg-transparent border-none shadow-none min-h-[100px]">
          <VideoPlayerInner
            src={src}
            poster={poster}
            isExpandedMode
            onCollapse={handleCollapse}
            initialTime={sharedTime}
            autoPlay={wasPlaying}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

interface VideoPlayerInnerProps {
  src: string;
  poster?: string;
  className?: string;
  isExpandedMode?: boolean;
  onExpand?: (currentTime: number, isPlaying: boolean) => void;
  onCollapse?: (currentTime: number) => void;
  initialTime?: number;
  autoPlay?: boolean;
}

const VideoPlayerInner = ({
  src,
  poster,
  className,
  isExpandedMode = false,
  onExpand,
  onCollapse,
  initialTime,
  autoPlay,
}: VideoPlayerInnerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [showControls, setShowControls] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      // Fallback: if duration is still unknown but we're playing, use current time as minimum duration
      if ((!duration || !isFinite(duration) || duration === 0) && video.currentTime > 0) {
        // This helps with WebM files where duration is unknown
        if (video.duration && isFinite(video.duration) && video.duration > 0) {
          setDuration(video.duration);
        }
      }
    };

    const updateDuration = () => {
      // Only update if we have a valid, finite duration
      if (video.duration && isFinite(video.duration) && video.duration > 0) {
        setDuration(video.duration);
      }
    };

    // For WebM files, try seeking to end briefly to force duration calculation
    const handleLoadedData = () => {
      if (!isFinite(video.duration) || video.duration === 0) {
        // Try to get duration by seeking - this works for some WebM files
        const currentPos = video.currentTime;
        video.currentTime = Number.MAX_SAFE_INTEGER;
        // Wait a tick then seek back
        setTimeout(() => {
          if (video.duration && isFinite(video.duration)) {
            setDuration(video.duration);
          }
          video.currentTime = currentPos;
        }, 100);
      }
    };

    const handleLoadedMetadata = () => {
      updateDuration();
      // Set initial time and autoplay after metadata is loaded
      if (initialTime !== undefined && initialTime > 0) {
        video.currentTime = initialTime;
        setCurrentTime(initialTime);
      }
      if (autoPlay) {
        video.play();
      }
    };

    // WebM files from MediaRecorder often don't have duration until more data loads
    const handleDurationChange = () => {
      updateDuration();
    };

    // Try to get duration when video can play through
    const handleCanPlayThrough = () => {
      updateDuration();
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setShowControls(true);
      // Sync both values to ensure progress shows 100%
      if (video.duration && isFinite(video.duration)) {
        setDuration(video.duration);
        setCurrentTime(video.duration);
      }
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleCanPlay = () => {
      setIsVideoReady(true);
      // Try to get duration when video is ready
      updateDuration();
      // For WebM files, try the seek trick if duration is still invalid
      if (!isFinite(video.duration) || video.duration === 0) {
        const currentPos = video.currentTime;
        video.currentTime = Number.MAX_SAFE_INTEGER;
        setTimeout(() => {
          if (video.duration && isFinite(video.duration)) {
            setDuration(video.duration);
          }
          video.currentTime = currentPos;
        }, 50);
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("canplay", handleCanPlay);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("loadeddata", handleLoadedData);
    video.addEventListener("durationchange", handleDurationChange);
    video.addEventListener("canplaythrough", handleCanPlayThrough);
    video.addEventListener("ended", handleEnded);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("canplay", handleCanPlay);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("loadeddata", handleLoadedData);
      video.removeEventListener("durationchange", handleDurationChange);
      video.removeEventListener("canplaythrough", handleCanPlayThrough);
      video.removeEventListener("ended", handleEnded);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
    };
  }, [initialTime, autoPlay, duration]);

  // Show controls when not playing
  useEffect(() => {
    if (!isPlaying) {
      setShowControls(true);
    }
  }, [isPlaying]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;

    const time = parseFloat(e.target.value);
    video.currentTime = time;
    setCurrentTime(time);
  };

  const formatTime = (time: number) => {
    if (!isFinite(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const progress = duration > 0 ? Math.round(Math.min((currentTime / duration) * 100, 100)) : 0;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative rounded-lg group overflow-clip border bg-muted",
        className
      )}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      {/* Loading skeleton - maintains aspect ratio */}
      {!isVideoReady && (
        <div className={cn(
          "aspect-video flex items-center justify-center",
          !isExpandedMode && "max-w-[500px]"
        )}>
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <div className="size-8 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
          </div>
        </div>
      )}

      <video
        ref={videoRef}
        src={src}
        poster={poster}
        preload="metadata"
        className={cn(
          "block h-auto m-0",
          !isExpandedMode && "max-w-[500px]",
          !isVideoReady && "hidden"
        )}
        onClick={togglePlay}
      />

      {/* Play overlay when paused */}
      {!isPlaying && isVideoReady && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center transition-opacity"
          aria-label="Play"
        >
          <div className="flex items-center justify-center size-14 rounded-full bg-white/90 border border-black text-black">
            <PlayIcon weight="fill" className="size-7" />
          </div>
        </button>
      )}

      {/* Controls - only show when video is ready */}
      {isVideoReady && (
      <div
        className={cn(
          "absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/50 to-transparent transition-opacity duration-200",
          showControls || !isPlaying ? "opacity-100" : "opacity-0"
        )}
      >
        {/* Progress Bar */}
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={currentTime}
          onChange={handleSeek}
          className="w-full h-1 rounded-full appearance-none cursor-pointer bg-white/30 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer"
          style={{
            background: `linear-gradient(to right, white ${progress}%, rgba(255,255,255,0.3) ${progress}%)`,
          }}
        />

        {/* Controls Row */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1">
            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="flex items-center justify-center size-8 rounded-md hover:bg-white/20 transition-colors"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <PauseIcon weight="fill" className="size-5 text-white" />
              ) : (
                <PlayIcon weight="fill" className="size-5 text-white" />
              )}
            </button>

            {/* Mute */}
            <button
              onClick={toggleMute}
              className="flex items-center justify-center size-8 rounded-md hover:bg-white/20 transition-colors"
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? (
                <SpeakerXIcon className="size-5 text-white" />
              ) : (
                <SpeakerHighIcon className="size-5 text-white" />
              )}
            </button>

            {/* Time */}
            <span className="text-xs text-white/80 ml-1">
              {formatTime(currentTime)} / {duration > 0 && isFinite(duration) ? formatTime(duration) : "--:--"}
            </span>
          </div>

          {/* Expand/Collapse */}
          {isExpandedMode ? (
            <button
              onClick={() => {
                videoRef.current?.pause();
                onCollapse?.(currentTime);
              }}
              className="flex items-center justify-center size-8 rounded-md hover:bg-white/20 transition-colors"
              aria-label="Collapse"
            >
              <ArrowsInIcon className="size-5 text-white" />
            </button>
          ) : (
            <button
              onClick={() => {
                videoRef.current?.pause();
                onExpand?.(currentTime, isPlaying);
              }}
              className="flex items-center justify-center size-8 rounded-md hover:bg-white/20 transition-colors"
              aria-label="Expand"
            >
              <ArrowsOutIcon className="size-5 text-white" />
            </button>
          )}
        </div>
      </div>
      )}
    </div>
  );
};
