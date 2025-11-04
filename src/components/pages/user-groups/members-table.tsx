import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Mail, Trash2, CheckIcon, AlertCircle, Pencil } from "lucide-react";
import { useState, memo, useCallback } from "react";
import { toast } from "sonner";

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
      // No change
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
    return (
      <div className="text-center py-12 text-muted-foreground border border-dashed rounded-md">
        <Mail className="size-6 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No members added yet</p>
      </div>
    );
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
            filteredMembers.map((email, idx) => (
              <TableRow key={idx}>
                <TableCell>
                  {editingEmail === email ? (
                    <div className="flex items-center gap-2">
                      <Mail className="size-4 text-muted-foreground" />
                      <Input
                        type="email"
                        value={editEmailValue}
                        onChange={(e) => setEditEmailValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleSaveEdit();
                          } else if (e.key === "Escape") {
                            handleCancelEdit();
                          }
                        }}
                        className="font-mono text-sm"
                        autoFocus
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <Mail className="size-4 text-muted-foreground" />
                      <span className="font-mono text-sm">{email}</span>
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  {editingEmail === email ? (
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={handleSaveEdit}
                      >
                        <CheckIcon className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={handleCancelEdit}
                      >
                        <AlertCircle className="size-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleStartEdit(email)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onRemove(email)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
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
