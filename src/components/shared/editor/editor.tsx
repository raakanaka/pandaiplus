import { EditorContent, EditorContext, useEditor } from "@tiptap/react";
import { useEffect } from "react";
import { removeColorStyleHtml } from "@/lib/remove-color-style-html";
import { extensions } from "./extensions";
import {
  handleImageDrop,
  handleImagePaste,
  uploadFn,
} from "./editor.image-upload";
import {
  handleMediaDrop,
  handleMediaPaste,
  uploadMediaFn,
  type MediaType,
} from "./editor.media-upload";
import { EditorToolbar } from "./toolbar";
import { handleCommandNavigation } from "./extensions/command-navigation";
import { cn } from "@/lib/utils";

interface Props {
  disabled?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  maxLength?: number;
  onContentLengthChange?: (length: number) => void;
  placeholder?: string;
  editorClassName?: string;
  toolbarClassName?: string;
  autofocus?: boolean | "start" | "end" | number;
  onMediaUpload?: (file: File, mediaType: MediaType) => Promise<string>;
}

export const Editor = ({
  value,
  onChange,
  maxLength,
  onContentLengthChange,
  placeholder,
  editorClassName,
  toolbarClassName,
  autofocus = false,
  disabled = false,
  onMediaUpload,
}: Props) => {
  const editor = useEditor({
    extensions: extensions({ limit: maxLength, placeholder: placeholder }),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: cn(
          "custom-prose focus:outline-none outline-none rounded-b-md border p-4 md:p-6  relative w-full min-h-[140px]  border-t-0 min-w-full bg-card",
          editorClassName,
          disabled && "animate-pulse opacity-50"
        ),
      },
      transformPastedText: (text) => {
        text = text.replace(/&nbsp;/g, " ");
        return text;
      },
      transformPastedHTML: (html) => {
        return removeColorStyleHtml(html);
      },
      handleKeyDown: (_, event) => handleCommandNavigation(event),
      handlePaste: (view, event) => {
        // Try image first, then media
        if (handleImagePaste(view, event, uploadFn)) return true;
        if (onMediaUpload && handleMediaPaste(view, event, uploadMediaFn, onMediaUpload)) return true;
        return false;
      },
      handleDrop: (view, event, _slice, moved) => {
        // Try image first, then media
        if (handleImageDrop(view, event, moved, uploadFn)) return true;
        if (onMediaUpload && handleMediaDrop(view, event, moved, uploadMediaFn, onMediaUpload)) return true;
        return false;
      },
    },
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
      onContentLengthChange?.(editor.storage.characterCount.characters());
    },
    onCreate({ editor }) {
      onContentLengthChange?.(editor.storage.characterCount.characters());
    },
    autofocus: autofocus,
  });

  useEffect(() => {
    if (!editor || !value) return;
    if (editor.getHTML() !== value) {
      editor.commands.setContent(value);
      onContentLengthChange?.(editor.storage.characterCount.characters());
    }
  }, [editor, value, onContentLengthChange]);

  return (
    <div>
      <EditorContext.Provider value={{ editor }}>
        {editor && (
          <EditorToolbar
            editor={editor}
            className={cn("rounded-t-md", toolbarClassName)}
            onMediaUpload={onMediaUpload}
          />
        )}
        <EditorContent
          editor={editor}
          className={cn("h-full", editorClassName)}
          placeholder={placeholder}
        />
        {/* <ImageResizer /> */}
      </EditorContext.Provider>
    </div>
  );
};
