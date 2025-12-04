import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Editor as TiptapEditor } from "@tiptap/react";
import { ListBulletsIcon } from "@phosphor-icons/react/dist/csr/ListBullets";
import { ListNumbersIcon } from "@phosphor-icons/react/dist/csr/ListNumbers";
import { QuotesIcon } from "@phosphor-icons/react/dist/csr/Quotes";
import { CodeIcon } from "@phosphor-icons/react/dist/csr/Code";
import { TextBIcon } from "@phosphor-icons/react/dist/csr/TextB";
import { TextItalicIcon } from "@phosphor-icons/react/dist/csr/TextItalic";
import { TextUnderlineIcon } from "@phosphor-icons/react/dist/csr/TextUnderline";
import { TextStrikethroughIcon } from "@phosphor-icons/react/dist/csr/TextStrikethrough";
import InsertLink from "./insert-link";
import InsertMedia from "./insert-media";
import EditorMenuTextStyle from "../editor-menu.text-style";
import type { MediaType } from "../editor.media-upload";

export const EditorToolbar = ({
  className,
  editor,
  onMediaUpload,
}: {
  className?: string;
  editor: TiptapEditor;
  onMediaUpload?: (file: File, mediaType: MediaType) => Promise<string>;
}) => {
  return (
    <div
      className={cn(
        "flex flex-row flex-wrap gap-1 items-center bg-muted/50 z-50 p-1.5 border",
        className
      )}
    >
      <EditorMenuTextStyle editor={editor} />

      <div className="border-l border-foreground/20 border-dashed h-5 mx-2"></div>

      <Button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        size={"icon"}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        variant={editor.isActive("bold") ? "default" : "ghost"}
        className="text-base"
      >
        <TextBIcon weight="duotone" className="text-primary"/>
      </Button>
      <Button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        size={"icon"}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        variant={editor.isActive("italic") ? "default" : "ghost"}
        
        className="italic  text-base"
      >
        <TextItalicIcon weight="duotone" className="text-primary"/>
      </Button>

      <Button
        type="button"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        size={"icon"}
        disabled={!editor.can().chain().focus().toggleUnderline().run()}
        variant={editor.isActive("underline") ? "default" : "ghost"}
        
        className="  underline text-base"
      >
        <TextUnderlineIcon weight="duotone" className="text-primary"/>
      </Button>

      <Button
        type="button"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        size={"icon"}
        disabled={!editor.can().chain().focus().toggleStrike().run()}
        variant={editor.isActive("strike") ? "default" : "ghost"}
        
        className="  line-through text-base"
      >
        <TextStrikethroughIcon weight="duotone" className="text-primary"/>
      </Button>

      <Button
        type="button"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        size={"icon"}
        disabled={!editor.can().chain().focus().toggleBlockquote().run()}
        variant={editor.isActive("blockquote") ? "default" : "ghost"}
        
      >
        <QuotesIcon weight="duotone" className="text-primary"/>
      </Button>

      <div className="border-l border-foreground/20 border-dashed h-5 mx-2"></div>

      <Button
        type="button"
        size={"icon"}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        variant={editor.isActive("bulletList") ? "default" : "ghost"}
        
      >
        <ListBulletsIcon weight="duotone" className="text-primary"/>
      </Button>
      <Button
        type="button"
        size={"icon"}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        variant={editor.isActive("orderedList") ? "default" : "ghost"}
        
      >
        <ListNumbersIcon weight="duotone" className="text-primary"/>
      </Button>

      <div className="border-l border-foreground/20 border-dashed h-5 mx-2"></div>

      <Button
        type="button"
        size={"icon"}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        variant={editor.isActive("codeBlock") ? "default" : "ghost"}

      >
        <CodeIcon weight="duotone" className="text-primary"/>
      </Button>

      <div className="border-l border-foreground/20 border-dashed h-5 mx-2"></div>

      <InsertLink editor={editor} />
      {onMediaUpload && (
        <InsertMedia editor={editor} onMediaUpload={onMediaUpload} />
      )}
    </div>
  );
};
