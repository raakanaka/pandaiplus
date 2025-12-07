import { type NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { Button } from "@/components/ui/button";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { Image } from "@/components/ui/image";

export default function ImageNodeView({
  node,
  deleteNode,
  selected,
}: NodeViewProps) {
  const { src, alt, width, height } = node.attrs;

  return (
    <NodeViewWrapper
      className={`image-node relative group p-0 max-w-[500px] max-h-[500px] inline-block ${selected ? "ring-2 ring-primary ring-offset-2 rounded-lg" : ""}`}
    >
      <Image
        src={src}
        alt={alt || "Image"}
        width={width || undefined}
        height={height || undefined}
        className="rounded-lg max-w-full h-auto m-0 max-h-[500px]"
        draggable={false}
      />
      <Button
        type="button"
        size="icon-sm"
        variant="destructive"
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={deleteNode}
        contentEditable={false}
      >
        <TrashIcon size={14} />
      </Button>
    </NodeViewWrapper>
  );
}
