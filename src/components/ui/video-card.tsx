import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface VideoCardProps {
  src: string;
  poster?: string;
  title?: string;
  description?: string;
  className?: string;
}

export function VideoCard({
  src,
  poster,
  title,
  description,
  className,
}: VideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay might be blocked, ignore error
      });
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <div
      className={cn(
        "group relative rounded-xl border border-border bg-card overflow-hidden cursor-pointer transition-all duration-300 hover:border-primary/30 hover:shadow-lg",
        className
      )}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative aspect-video bg-muted">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
        {/* Play indicator overlay - shows when not hovering */}
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity duration-300",
            isHovered ? "opacity-0" : "opacity-100"
          )}
        >
          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
            <svg
              className="w-5 h-5 text-primary ml-0.5"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>
      {(title || description) && (
        <div className="p-4">
          {title && <h3 className="font-semibold mb-1">{title}</h3>}
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      )}
    </div>
  );
}
