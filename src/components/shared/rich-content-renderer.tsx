import parse, { type DOMNode, Element } from "html-react-parser";
import { useState } from "react";
import { Image } from "@/components/ui/image";
import { AudioPlayer } from "@/components/ui/audio-player";
import { VideoPlayer } from "@/components/ui/video-player";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * Image component with click-to-expand dialog
 */
function ClickableImage({
  src,
  alt,
  className,
  width,
}: {
  src: string;
  alt: string;
  className?: string;
  width: number;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <span onClick={(e) => e.stopPropagation()} className="block">
        <Image
          src={src}
          alt={alt}
          width={width}
          className={cn(
            "cursor-pointer transition-all duration-200 hover:opacity-90 hover:scale-[1.01] w-fit",
            className
          )}
          onClick={() => setIsOpen(true)}
        />
      </span>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          className="p-0 sm:p-0 bg-transparent border-none shadow-none max-w-[95vw]"
          onClick={(e) => e.stopPropagation()}
        >
          <Image
            src={src}
            alt={alt}
            className="overflow-clip max-h-[95vh] w-full h-full max-w-[95vw] object-contain"
            onClick={() => setIsOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

interface RichContentRendererProps {
  /** HTML content to render */
  content: string;
  /** Additional class names for the container */
  className?: string;
  /** Max width for images (default: 600) */
  imageMaxWidth?: number;
  /**
   * Simple mode - uses dangerouslySetInnerHTML for better performance.
   * Use this for list views with many items.
   * Full mode (default) - parses HTML and replaces media with custom components.
   */
  simple?: boolean;
}

/**
 * Renders HTML content with custom React components for media elements.
 * - Images use Cloudflare-optimized Image component
 * - Audio uses custom AudioPlayer component
 * - Video uses custom VideoPlayer component
 */
export function RichContentRenderer({
  content,
  className,
  imageMaxWidth = 600,
  simple = false,
}: RichContentRendererProps) {
  if (!content || content === "<p></p>") {
    return (
      <p className="text-muted-foreground italic">
        No content available.
      </p>
    );
  }

  // Simple mode: fast rendering with native HTML elements
  if (simple) {
    return (
      <div
        className={cn("custom-prose max-w-none", className)}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  // Full mode: parse HTML and replace media with custom components
  const options = {
    replace: (domNode: DOMNode) => {
      if (!(domNode instanceof Element)) return;

      // Replace <img> with custom Image component
      if (domNode.name === "img") {
        const { src, alt, class: imgClass } = domNode.attribs;
        if (!src) return null;

        return (
          <ClickableImage
            src={src}
            alt={alt || "Image"}
            width={imageMaxWidth}
            className={cn("my-2 rounded-lg max-w-[400px] max-h-[400px] h-auto", imgClass)}
          />
        );
      }

      // Replace <audio> with custom AudioPlayer component
      if (domNode.name === "audio") {
        const src = domNode.attribs.src || getSourceFromChildren(domNode);
        if (!src) return null;

        return (
          <div onClick={(e) => e.stopPropagation()}>
            <AudioPlayer src={src} className="my-3" />
          </div>
        );
      }

      // Replace <video> with custom VideoPlayer component
      if (domNode.name === "video") {
        const { src, poster } = domNode.attribs;
        const videoSrc = src || getSourceFromChildren(domNode);
        if (!videoSrc) return null;

        return (
          <span onClick={(e) => e.stopPropagation()} className="block w-fit">
            <VideoPlayer src={videoSrc} poster={poster} />
          </span>
        );
      }

      return undefined;
    },
  };

  return (
    <div className={cn("custom-prose max-w-none", className)}>
      {parse(content, options)}
    </div>
  );
}

/**
 * Helper to extract src from <source> children of audio/video elements
 */
function getSourceFromChildren(element: Element): string | null {
  for (const child of element.children) {
    if (child instanceof Element && child.name === "source") {
      return child.attribs.src || null;
    }
  }
  return null;
}
