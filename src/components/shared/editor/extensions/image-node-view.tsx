import { type NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { Button } from "@/components/ui/button";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";

export default function ImageNodeView({
  node,
  deleteNode,
  selected,
}: NodeViewProps) {
  const { src, alt, width, height } = node.attrs;

  return (
    <NodeViewWrapper
      className={`image-node relative group my-2 inline-block ${selected ? "ring-2 ring-primary ring-offset-2 rounded-lg" : ""}`}
    >
      <img
        src={src}
        alt={alt || "Image"}
        width={width || undefined}
        height={height || undefined}
        className="rounded-lg max-w-full h-auto"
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
