import { type NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { Button } from "@/components/ui/button";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { AudioPlayer } from "@/components/ui/audio-player";

export default function AudioNodeView({
  node,
  deleteNode,
  selected,
}: NodeViewProps) {
  return (
    <NodeViewWrapper
      className={`audio-node relative group my-3 ${selected ? "ring-2 ring-primary ring-offset-2 rounded-full" : ""}`}
    >
      <AudioPlayer src={node.attrs.src} />
      <Button
        type="button"
        size="icon-sm"
        variant="destructive"
        className="absolute top-1/2 -translate-y-1/2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={deleteNode}
        contentEditable={false}
      >
        <TrashIcon size={14} />
      </Button>
    </NodeViewWrapper>
  );
}
