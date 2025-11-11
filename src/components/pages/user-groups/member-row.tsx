import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TableCell, TableRow } from "@/components/ui/table";
import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { PencilIcon } from "@phosphor-icons/react/dist/csr/Pencil";
import { memo } from "react";

type MemberRowProps = {
  email: string;
  isEditing: boolean;
  editValue: string;
  onEditValueChange: (value: string) => void;
  onStartEdit: () => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onRemove: () => void;
};

export const MemberRow = memo(function MemberRow({
  email,
  isEditing,
  editValue,
  onEditValueChange,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onRemove,
}: MemberRowProps) {
  return (
    <TableRow>
      <TableCell>
        {isEditing ? (
          <div className="flex items-center gap-2">
            <EnvelopeIcon className="size-4 text-muted-foreground" />
            <Input
              type="email"
              value={editValue}
              onChange={(e) => onEditValueChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onSaveEdit();
                } else if (e.key === "Escape") {
                  onCancelEdit();
                }
              }}
              className="font-mono text-sm"
              autoFocus
            />
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <EnvelopeIcon className="size-4 text-muted-foreground" />
            <span className="font-mono text-sm">{email}</span>
          </div>
        )}
      </TableCell>
      <TableCell>
        {isEditing ? (
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={onSaveEdit}>
              <CheckIcon className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={onCancelEdit}>
              <WarningCircleIcon className="size-4" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={onStartEdit}>
              <PencilIcon className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={onRemove}>
              <TrashIcon className="size-4" />
            </Button>
          </div>
        )}
      </TableCell>
    </TableRow>
  );
});
