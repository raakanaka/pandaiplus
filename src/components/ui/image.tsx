;

import { type ImgHTMLAttributes, useState } from "react";
import { cn } from "@/lib/utils";

interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height"> {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  quality?: number;
  fit?: "scale-down" | "contain" | "cover" | "crop" | "pad";
  format?: "auto" | "webp" | "avif" | "json";
  blur?: number;
  sharpen?: number;
  brightness?: number;
  contrast?: number;
  className?: string;
  fallback?: string;
}

/**
 * Custom Image component with Cloudflare Image Optimization
 * API similar to Next.js Image component
 *
 * @example
 * <Image
 *   src="https://assets.evaly.io/profile.png"
 *   alt="Profile"
 *   width={85}
 * />
 */
export const Image = ({
  src,
  alt,
  width,
  height,
  quality = 85,
  fit = "scale-down",
  format = "auto",
  blur,
  sharpen,
  brightness,
  contrast,
  className,
  fallback = "/images/placeholder.png",
  ...props
}: ImageProps) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // If src is empty or error occurred, use fallback
  if (!src || hasError) {
    return (
      <img
        src={fallback}
        alt={alt}
        className={cn("bg-muted", className)}
        {...props}
      />
    );
  }

  // Build Cloudflare Image Optimization URL
  const getOptimizedUrl = (originalSrc: string): string => {
    // If it's not an absolute URL or doesn't need optimization, return as-is
    if (!originalSrc.startsWith("http://") && !originalSrc.startsWith("https://")) {
      return originalSrc;
    }

    // Build optimization parameters
    const params: string[] = [];

    if (width) params.push(`width=${width}`);
    if (height) params.push(`height=${height}`);
    if (quality) params.push(`quality=${quality}`);
    if (fit) params.push(`fit=${fit}`);
    if (format) params.push(`format=${format}`);
    if (blur) params.push(`blur=${blur}`);
    if (sharpen) params.push(`sharpen=${sharpen}`);
    if (brightness) params.push(`brightness=${brightness}`);
    if (contrast) params.push(`contrast=${contrast}`);

    // Construct Cloudflare CDN-CGI URL
    const optimizationParams = params.join(",");
    return `https://www.evaly.io/cdn-cgi/image/${optimizationParams}/${originalSrc}`;
  };

  const optimizedSrc = getOptimizedUrl(src);

  return (
    <img
      src={optimizedSrc}
      alt={alt}
      width={width}
      height={height}
      className={cn(
        "transition-opacity duration-300",
        isLoading && "opacity-0",
        !isLoading && "opacity-100",
        className
      )}
      onLoad={() => setIsLoading(false)}
      onError={() => {
        setHasError(true);
        setIsLoading(false);
      }}
      {...props}
    />
  );
};
