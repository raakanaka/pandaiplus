import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { ImageIcon } from "@phosphor-icons/react/dist/csr/Image";
import { MicrophoneIcon } from "@phosphor-icons/react/dist/csr/Microphone";
import { VideoIcon } from "@phosphor-icons/react/dist/csr/Video";
import { type Editor } from "@tiptap/core";
import { type MediaType, uploadMediaFn, isImageFile, isAudioFile, isVideoFile } from "../editor.media-upload";
import { toast } from "sonner";

interface InsertMediaProps {
  editor: Editor;
  onMediaUpload: (file: File, mediaType: MediaType) => Promise<string>;
}

const InsertMedia = ({ editor, onMediaUpload }: InsertMediaProps) => {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
    expectedType: MediaType
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate that file type matches expected type
    const isCorrectType =
      (expectedType === "image" && isImageFile(file)) ||
      (expectedType === "audio" && isAudioFile(file)) ||
      (expectedType === "video" && isVideoFile(file));

    if (!isCorrectType) {
      toast.error(`Please select a valid ${expectedType} file.`);
      // Reset file input
      if (expectedType === "image" && imageInputRef.current) {
        imageInputRef.current.value = "";
      } else if (expectedType === "audio" && audioInputRef.current) {
        audioInputRef.current.value = "";
      } else if (expectedType === "video" && videoInputRef.current) {
        videoInputRef.current.value = "";
      }
      return;
    }

    // Get current cursor position
    const pos = editor.state.selection.from;

    // Use the upload function
    await uploadMediaFn(file, editor.view, pos, onMediaUpload);

    // Reset file input
    if (expectedType === "image" && imageInputRef.current) {
      imageInputRef.current.value = "";
    } else if (expectedType === "audio" && audioInputRef.current) {
      audioInputRef.current.value = "";
    } else if (expectedType === "video" && videoInputRef.current) {
      videoInputRef.current.value = "";
    }
  };

  return (
    <>
      {/* Hidden file inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleFileSelect(e, "image")}
        className="hidden"
      />
      <input
        ref={audioInputRef}
        type="file"
        accept=".mp3,.wav,.ogg,.webm,.m4a,audio/mpeg,audio/wav,audio/ogg,audio/webm,audio/x-m4a"
        onChange={(e) => handleFileSelect(e, "audio")}
        className="hidden"
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        onChange={(e) => handleFileSelect(e, "video")}
        className="hidden"
      />

      {/* Image upload button */}
      <Button
        type="button"
        size="icon"
        variant="ghost"
        title="Upload image"
        onClick={() => imageInputRef.current?.click()}
      >
        <ImageIcon />
      </Button>

      {/* Audio upload button */}
      <Button
        type="button"
        size="icon"
        variant="ghost"
        title="Upload audio"
        onClick={() => audioInputRef.current?.click()}
      >
        <MicrophoneIcon />
      </Button>

      {/* Video upload button */}
      <Button
        type="button"
        size="icon"
        variant="ghost"
        title="Upload video"
        onClick={() => videoInputRef.current?.click()}
      >
        <VideoIcon />
      </Button>
    </>
  );
};

export default InsertMedia;
