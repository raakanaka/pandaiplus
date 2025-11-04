import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Mail, CheckIcon, AlertCircle } from "lucide-react";
import { useState, memo } from "react";
import type { EmailValidation } from "./types";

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

  const validCount = validatedEmails.filter((v) => v.status === "valid").length;
  const invalidCount = validatedEmails.filter(
    (v) => v.status === "invalid"
  ).length;
  const duplicateCount = validatedEmails.filter(
    (v) => v.status === "duplicate"
  ).length;

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (!newOpen) {
          setBulkEmails("");
          setValidatedEmails([]);
        }
      }}
    >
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
          <div className="space-y-2">
            <textarea
              placeholder="Enter multiple emails (one per line, or comma/semicolon separated)"
              value={bulkEmails}
              onChange={(e) => handleTextChange(e.target.value)}
              className="w-full min-h-[120px] p-3 text-sm border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="text-xs text-muted-foreground">
              Separate emails with commas, semicolons, or new lines
            </p>
          </div>

          {/* Validation Summary */}
          {validatedEmails.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <span className="text-muted-foreground">
                    Valid:{" "}
                    <span className="font-medium text-foreground">
                      {validCount}
                    </span>
                  </span>
                </div>
                {invalidCount > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">
                      Invalid:{" "}
                      <span className="font-medium text-foreground">
                        {invalidCount}
                      </span>
                    </span>
                  </div>
                )}
                {duplicateCount > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">
                      Duplicate:{" "}
                      <span className="font-medium text-foreground">
                        {duplicateCount}
                      </span>
                    </span>
                  </div>
                )}
              </div>

              {/* Preview List */}
              <div className="border rounded-md max-h-[240px] overflow-y-auto">
                <div className="divide-y">
                  {validatedEmails.map((validated, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center gap-2 p-2 text-sm ${
                        validated.status === "valid"
                          ? ""
                          : validated.status === "invalid"
                            ? "bg-red-50 dark:bg-red-950/20"
                            : "bg-yellow-50 dark:bg-yellow-950/20"
                      }`}
                    >
                      {validated.status === "valid" && (
                        <CheckIcon className="size-4 text-green-600 shrink-0" />
                      )}
                      {validated.status === "invalid" && (
                        <AlertCircle className="size-4 text-red-600 shrink-0" />
                      )}
                      {validated.status === "duplicate" && (
                        <AlertCircle className="size-4 text-yellow-600 shrink-0" />
                      )}
                      <span className="flex-1 font-mono break-all">
                        {validated.email}
                      </span>
                      <span className="text-xs text-muted-foreground capitalize shrink-0">
                        {validated.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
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
