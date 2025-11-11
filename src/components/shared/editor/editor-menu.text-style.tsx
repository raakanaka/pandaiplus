import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Editor } from "@tiptap/core";
import { useState } from "react";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";

const EditorMenuTextStyle = ({ editor }: { editor: Editor }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          size={"sm"}
          variant={"outline"}
          type="button"
          className="justify-between w-[120px]"
        >
          {editor.getAttributes("heading").level
            ? `Heading`
            : "Text"}
          <CaretDownIcon size={16} />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-2 flex flex-col w-32" align="start">
        <Button
          type="button"
          onClick={() => editor.chain().focus().setParagraph().run()}
          variant={editor.isActive("paragraph") ? "default" : "ghost"}
          className="justify-start"
        >
          Text
        </Button>

        <Button
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          variant={editor.isActive("heading", { level: 2 }) ? "default" : "ghost"}
          className="justify-start"
        >
          Heading
        </Button>
      </PopoverContent>
    </Popover>
  );
};

export default EditorMenuTextStyle;
