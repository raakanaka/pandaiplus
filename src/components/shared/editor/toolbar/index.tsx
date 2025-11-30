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
import EditorMenuTextStyle from "../editor-menu.text-style";

export const EditorToolbar = ({
  className,
  editor,
}: {
  className?: string;
  editor: TiptapEditor;
}) => {
  return (
    <div
      className={cn(
        "flex flex-row flex-wrap gap-1 items-center bg-background/90 backdrop-blur-md z-50 p-1.5 border",
        className
      )}
    >
      <EditorMenuTextStyle editor={editor} />

      <div className="border-l border-foreground/50 border-dashed h-4 mx-2"></div>

      <Button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        size={"icon-sm"}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        variant={editor.isActive("bold") ? "default" : "ghost"}
        className="text-base"
        
      >
        <TextBIcon />
      </Button>
      <Button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        size={"icon-sm"}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        variant={editor.isActive("italic") ? "default" : "ghost"}
        
        className="italic  text-base"
      >
        <TextItalicIcon />
      </Button>

      <Button
        type="button"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        size={"icon-sm"}
        disabled={!editor.can().chain().focus().toggleUnderline().run()}
        variant={editor.isActive("underline") ? "default" : "ghost"}
        
        className="  underline text-base"
      >
        <TextUnderlineIcon />
      </Button>

      <Button
        type="button"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        size={"icon-sm"}
        disabled={!editor.can().chain().focus().toggleStrike().run()}
        variant={editor.isActive("strike") ? "default" : "ghost"}
        
        className="  line-through text-base"
      >
        <TextStrikethroughIcon />
      </Button>

      <Button
        type="button"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        size={"icon-sm"}
        disabled={!editor.can().chain().focus().toggleBlockquote().run()}
        variant={editor.isActive("blockquote") ? "default" : "ghost"}
        
      >
        <QuotesIcon size={16} />
      </Button>

      <div className="border-l border-foreground/50 border-dashed h-4 mx-2"></div>

      <Button
        type="button"
        size={"icon-sm"}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        variant={editor.isActive("bulletList") ? "default" : "ghost"}
        
      >
        <ListBulletsIcon size={16} />
      </Button>
      <Button
        type="button"
        size={"icon-sm"}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        variant={editor.isActive("orderedList") ? "default" : "ghost"}
        
      >
        <ListNumbersIcon size={16} />
      </Button>

      <div className="border-l border-foreground/50 border-dashed h-4 mx-2"></div>

      <Button
        type="button"
        size={"icon-sm"}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        variant={editor.isActive("codeBlock") ? "default" : "ghost"}

      >
        <CodeIcon size={16} />
      </Button>

      <div className="border-l border-foreground/50 border-dashed h-4 mx-2"></div>

      <InsertLink editor={editor} />
      {/* <InsertImage editor={editor} /> */}
    </div>
  );
};
