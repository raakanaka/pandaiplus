import { toast } from "sonner";
import { type EditorState } from "@tiptap/pm/state";
import { DecorationSet, type EditorView } from "@tiptap/pm/view";
import { uploadMediaPluginKey } from "./plugins/upload-media";

// Size limits in bytes
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_AUDIO_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB

// Allowed MIME types
const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];
const AUDIO_MIME_TYPES = [
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/webm",
  "audio/mp4",
  "audio/x-m4a",
];
const VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

export type MediaType = "image" | "audio" | "video";

const findPlaceholder = (state: EditorState, id: string) => {
  const decos = uploadMediaPluginKey.getState(state) as DecorationSet;
  const found = decos.find(undefined, undefined, (spec) => spec.id == id);
  return found.length ? found[0]?.from : null;
};

type MediaUploadFn = (
  file: File,
  view: EditorView,
  pos: number,
  onUpload: (file: File, mediaType: MediaType) => Promise<string>
) => Promise<void>;

/**
 * Check if a file is an image file
 */
export const isImageFile = (file: File): boolean => {
  return IMAGE_MIME_TYPES.includes(file.type) || file.type.startsWith("image/");
};

/**
 * Check if a file is an audio file
 */
export const isAudioFile = (file: File): boolean => {
  return AUDIO_MIME_TYPES.includes(file.type) || file.type.startsWith("audio/");
};

/**
 * Check if a file is a video file
 */
export const isVideoFile = (file: File): boolean => {
  return VIDEO_MIME_TYPES.includes(file.type) || file.type.startsWith("video/");
};

/**
 * Handle paste events for media files
 */
export const handleMediaPaste = (
  view: EditorView,
  event: ClipboardEvent,
  uploadFn: MediaUploadFn,
  onUpload: (file: File, mediaType: MediaType) => Promise<string>
) => {
  if (event.clipboardData?.files.length) {
    const [file] = Array.from(event.clipboardData.files);
    if (file && (isAudioFile(file) || isVideoFile(file))) {
      event.preventDefault();
      uploadFn(file, view, view.state.selection.from, onUpload);
      return true;
    }
  }
  return false;
};

/**
 * Handle drop events for media files
 */
export const handleMediaDrop = (
  view: EditorView,
  event: DragEvent,
  moved: boolean,
  uploadFn: MediaUploadFn,
  onUpload: (file: File, mediaType: MediaType) => Promise<string>
) => {
  if (!moved && event.dataTransfer?.files.length) {
    const [file] = Array.from(event.dataTransfer.files);
    if (file && (isAudioFile(file) || isVideoFile(file))) {
      event.preventDefault();
      const coordinates = view.posAtCoords({
        left: event.clientX,
        top: event.clientY,
      });
      uploadFn(file, view, (coordinates?.pos ?? 1) - 1, onUpload);
      return true;
    }
  }
  return false;
};

/**
 * Upload a media file (audio or video) to the editor
 */
export const uploadMediaFn: MediaUploadFn = async (
  file,
  view,
  pos,
  onUpload
) => {
  // Determine media type
  const mediaType: MediaType = isImageFile(file)
    ? "image"
    : isAudioFile(file)
      ? "audio"
      : "video";

  // Validate file type
  if (!isImageFile(file) && !isAudioFile(file) && !isVideoFile(file)) {
    toast.error("Invalid file type. Only image, audio and video files are supported.");
    return;
  }

  // Validate file size
  const maxSize =
    mediaType === "image"
      ? MAX_IMAGE_SIZE
      : mediaType === "audio"
        ? MAX_AUDIO_SIZE
        : MAX_VIDEO_SIZE;
  if (file.size > maxSize) {
    const maxSizeMB = maxSize / (1024 * 1024);
    toast.error(`File too large. Maximum ${mediaType} size is ${maxSizeMB}MB.`);
    return;
  }

  const id = crypto.randomUUID();
  const tr = view.state.tr;
  if (!tr.selection.empty) tr.deleteSelection();

  // Add placeholder decoration
  tr.setMeta(uploadMediaPluginKey, { add: { id, pos, mediaType } });
  view.dispatch(tr);

  try {
    // Upload the file
    const src = await onUpload(file, mediaType);
    const mediaPos = findPlaceholder(view.state, id);
    if (mediaPos == null) return;

    // Create the appropriate node type (image uses "image" node, not "audio"/"video")
    const nodeType = mediaType === "image" ? "image" : mediaType === "audio" ? "audio" : "video";
    const node = view.state.schema.nodes[nodeType]?.create({ src });
    if (!node) return;

    // Replace placeholder with actual node
    view.dispatch(
      view.state.tr
        .replaceWith(mediaPos, mediaPos, node)
        .setMeta(uploadMediaPluginKey, { remove: { id } })
    );

    toast.success(`${mediaType.charAt(0).toUpperCase() + mediaType.slice(1)} uploaded successfully.`);
  } catch (e) {
    console.error("Media upload error:", e);
    // Remove placeholder on error
    view.dispatch(
      view.state.tr
        .delete(pos, pos)
        .setMeta(uploadMediaPluginKey, { remove: { id } })
    );
    toast.error(`Failed to upload ${mediaType}. Please try again.`);
  }
};
