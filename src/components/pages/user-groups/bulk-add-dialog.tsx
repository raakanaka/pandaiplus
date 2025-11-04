import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Mail } from "lucide-react";
import { useState, memo } from "react";
import type { EmailValidation } from "./types";
import { EmailInputArea } from "./email-input-area";
import { EmailValidationSummary } from "./email-validation-summary";
import { EmailPreviewList } from "./email-preview-list";

type BulkAddDialogProps = {
  existingEmails: string[];
  onAddMembers: (emails: string[]) => Promise<void>;
  validateBulkEmails: (
    value: string,
    existingEmails: string[]
  ) => EmailValidation[];
};

export const BulkAddDialog = memo(function BulkAddDialog({
  existingEmails,
  onAddMembers,
  validateBulkEmails,
}: BulkAddDialogProps) {
  const [open, setOpen] = useState(false);
  const [bulkEmails, setBulkEmails] = useState("");
  const [validatedEmails, setValidatedEmails] = useState<EmailValidation[]>([]);
  const [isAdding, setIsAdding] = useState(false);

  const handleTextChange = (value: string) => {
    setBulkEmails(value);
    const validated = validateBulkEmails(value, existingEmails);
    setValidatedEmails(validated);
  };

  const handleAdd = async () => {
    const validEmails = validatedEmails
      .filter((v) => v.status === "valid")
      .map((v) => v.email);

    if (validEmails.length === 0) return;

    setIsAdding(true);
    try {
      await onAddMembers(validEmails);
      setBulkEmails("");
      setValidatedEmails([]);
      setOpen(false);
    } finally {
      setIsAdding(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setBulkEmails("");
      setValidatedEmails([]);
    }
  };

  const validCount = validatedEmails.filter((v) => v.status === "valid").length;
  const invalidCount = validatedEmails.filter(
    (v) => v.status === "invalid"
  ).length;
  const duplicateCount = validatedEmails.filter(
    (v) => v.status === "duplicate"
  ).length;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Mail className="size-4" />
          Add Email
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Bulk Add Members</DialogTitle>
          <DialogDescription>
            Enter multiple email addresses at once
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <EmailInputArea value={bulkEmails} onChange={handleTextChange} />

          {validatedEmails.length > 0 && (
            <div className="space-y-3">
              <EmailValidationSummary
                validCount={validCount}
                invalidCount={invalidCount}
                duplicateCount={duplicateCount}
              />
              <EmailPreviewList emails={validatedEmails} />
            </div>
          )}

          <Button
            onClick={handleAdd}
            variant="default"
            className="w-full"
            disabled={isAdding || validCount === 0}
          >
            <Plus className="size-4" />
            {isAdding
              ? "Adding..."
              : `Add ${validCount} Valid Email${validCount !== 1 ? "s" : ""}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
});
