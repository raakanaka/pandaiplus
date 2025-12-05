import { type NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { Button } from "@/components/ui/button";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";

export default function VideoNodeView({
  node,
  deleteNode,
  selected,
}: NodeViewProps) {
  return (
    <NodeViewWrapper
      className={`video-node relative group max-w-[500px] ${selected ? "ring-2 ring-primary ring-offset-2 rounded-lg" : ""}`}
    >
      <video
        src={node.attrs.src}
        controls
        className="w-full rounded-lg border border-muted"
        controlsList="nodownload"
      >
        Your browser does not support the video element.
      </video>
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
