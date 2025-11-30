import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { PencilLineIcon } from "@phosphor-icons/react/dist/csr/PencilLine";

interface EditSectionTitleDialogProps {
  sectionId: Id<"testSection">;
  disabled?: boolean;
}

/**
 * Hook: Manage section title form state
 */
function useSectionTitleForm(
  section: { title?: string; duration?: number } | null | undefined,
  sectionId: Id<"testSection">,
  onSuccess: () => void
) {
  const [title, setTitle] = useState<string>("");
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const updateSection = useMutation(api.organizer.testSection.update);

  // Sync title with section data
  useEffect(() => {
    if (section) {
      setTitle(section.title || "");
      setIsDirty(false);
    }
  }, [section]);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    setIsDirty(value !== (section?.title || ""));
  };

  const handleSave = async () => {
    if (!section || !title.trim()) return;

    setIsSaving(true);
    try {
      await updateSection({
        sectionId,
        data: {
          title: title.trim(),
          duration: section.duration,
        },
      });
      toast.success("Section title updated successfully");
      setIsDirty(false);
      onSuccess();
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to update section title");
      toast.error(errorMessage);
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    title,
    isDirty,
    isSaving,
    handleTitleChange,
    handleSave,
    canSave: title.trim().length > 0,
  };
}

/**
 * Component: Edit section title dialog
 */
export default function EditSectionTitleDialog({
  sectionId,
  disabled = false,
}: EditSectionTitleDialogProps) {
  const [open, setOpen] = useState(false);
  const section = useQuery(api.organizer.testSection.getById, { sectionId });

  const { title, isSaving, handleTitleChange, handleSave, canSave } = useSectionTitleForm(
    section,
    sectionId,
    () => setOpen(false)
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button rounded={false} variant="ghost" size="icon" disabled={disabled}>
          <PencilLineIcon />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Section Title</DialogTitle>
          <DialogDescription>Update the section title</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="section-title">Section Title</Label>
            <Input
              id="section-title"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Enter section title"
              onKeyDown={(e) => e.key === "Enter" && canSave && !isSaving && handleSave()}
              disabled={isSaving}
              autoFocus
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!canSave || isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
