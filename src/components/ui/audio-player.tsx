import { useRef, useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { PauseIcon } from "@phosphor-icons/react/dist/csr/Pause";

interface AudioPlayerProps {
  src: string;
  durationMs?: number;
  className?: string;
}

/**
 * Custom audio player - no download option exposed
 */
export const AudioPlayer = ({ src, durationMs, className }: AudioPlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(durationMs ? durationMs / 1000 : 0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      if (!isDragging) {
        setCurrentTime(audio.currentTime);
      }
    };
    const handleLoadedMetadata = () => {
      if (isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(duration); // Show 100% when ended
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [isDragging, duration]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const seekToPosition = useCallback(
    (clientX: number, shouldSeekAudio = false) => {
      const progressBar = progressRef.current;
      const audio = audioRef.current;
      if (!progressBar || !duration) return;

      const rect = progressBar.getBoundingClientRect();
      const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const newTime = percent * duration;
      setCurrentTime(newTime);

      if (shouldSeekAudio && audio) {
        audio.currentTime = newTime;
      }

      return newTime;
    },
    [duration]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      // Direct click (not drag) - seek immediately
      seekToPosition(e.clientX, true);
    },
    [seekToPosition]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(true);
      seekToPosition(e.clientX, false);
    },
    [seekToPosition]
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      seekToPosition(e.clientX, false);
    };

    const handleMouseUp = (e: MouseEvent) => {
      seekToPosition(e.clientX, true);
      setIsDragging(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, seekToPosition]);

  const formatTime = (time: number) => {
    if (!isFinite(time) || isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      className={cn(
        "flex items-center gap-3 py-2 px-3 rounded-full bg-secondary border max-w-[400px]",
        className
      )}
    >
      <audio ref={audioRef} src={src} preload="metadata" />

      {/* Play/Pause Button */}
      <button
        onClick={togglePlay}
        className="flex items-center justify-center size-8 rounded-full bg-primary text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? (
          <PauseIcon weight="fill" className="size-3.5" />
        ) : (
          <PlayIcon weight="fill" className="size-3.5 ml-0.5" />
        )}
      </button>

      {/* Progress Bar */}
      <div
        ref={progressRef}
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        className="relative flex-1 h-2 rounded-full bg-foreground/20 cursor-pointer group"
      >
        {/* Fill */}
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${progress}%` }}
        />
        {/* Handle - positioned on the track */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 size-3 rounded-full bg-primary border-2 border-background opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
          style={{ left: `${progress}%` }}
        />
      </div>

      {/* Time */}
      <span className="text-xs text-muted-foreground tabular-nums shrink-0 min-w-[70px] text-right">
        {formatTime(currentTime)} / {formatTime(duration)}
      </span>
    </div>
  );
};
