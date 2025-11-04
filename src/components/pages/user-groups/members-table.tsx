import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState, memo, useCallback } from "react";
import { toast } from "sonner";
import { MemberRow } from "./member-row";
import { MembersEmptyState } from "./members-empty-state";

type MembersTableProps = {
  members: string[];
  searchQuery: string;
  onRemove: (email: string) => Promise<void>;
  onUpdateEmail: (oldEmail: string, newEmail: string) => Promise<void>;
  validateEmail: (email: string) => boolean;
};

export const MembersTable = memo(function MembersTable({
  members,
  searchQuery,
  onRemove,
  onUpdateEmail,
  validateEmail,
}: MembersTableProps) {
  const [editingEmail, setEditingEmail] = useState<string | null>(null);
  const [editEmailValue, setEditEmailValue] = useState("");

  const filteredMembers = members.filter((email) =>
    email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStartEdit = useCallback((email: string) => {
    setEditingEmail(email);
    setEditEmailValue(email);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingEmail(null);
    setEditEmailValue("");
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!editEmailValue.trim() || !validateEmail(editEmailValue)) {
      toast.error("Please enter a valid email address");
      return;
    }

    if (editEmailValue === editingEmail) {
      handleCancelEdit();
      return;
    }

    try {
      await onUpdateEmail(editingEmail!, editEmailValue.trim());
      handleCancelEdit();
    } catch (error) {
      // Error already handled in parent
    }
  }, [
    editEmailValue,
    editingEmail,
    validateEmail,
    onUpdateEmail,
    handleCancelEdit,
  ]);

  if (members.length === 0) {
    return <MembersEmptyState />;
  }

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead className="w-[120px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredMembers.length > 0 ? (
            filteredMembers.map((email) => (
              <MemberRow
                key={email}
                email={email}
                isEditing={editingEmail === email}
                editValue={editEmailValue}
                onEditValueChange={setEditEmailValue}
                onStartEdit={() => handleStartEdit(email)}
                onSaveEdit={handleSaveEdit}
                onCancelEdit={handleCancelEdit}
                onRemove={() => onRemove(email)}
              />
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={2}
                className="text-center py-8 text-muted-foreground"
              >
                No members found matching "{searchQuery}"
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
});
