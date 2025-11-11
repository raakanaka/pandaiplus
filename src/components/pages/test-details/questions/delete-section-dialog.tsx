import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { useState, useMemo } from "react";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { getErrorMessage } from "@/lib/utils";

interface DeleteSectionDialogProps {
  sectionId: Id<"testSection">;
  testId: Id<"test">;
  disabled?: boolean;
}

/**
 * Utility: Check if section can be deleted
 */
function canDeleteSection(sections: Array<unknown> | undefined): boolean {
  if (!sections) return false;
  return sections.length > 1;
}

/**
 * Hook: Manage section deletion
 */
function useDeleteSection(
  sectionId: Id<"testSection">,
  testId: Id<"test">,
  onSuccess: () => void
) {
  const [isDeleting, setIsDeleting] = useState(false);
  const section = useQuery(api.organizer.testSection.getById, { sectionId });
  const sections = useQuery(api.organizer.testSection.getByTestId, { testId });
  const deleteSection = useMutation(api.organizer.testSection.remove);

  const canDelete = useMemo(() => canDeleteSection(sections), [sections]);

  const handleDelete = async () => {
    if (!canDelete) {
      toast.error("Cannot delete the last section");
      onSuccess();
      return;
    }

    setIsDeleting(true);
    try {
      await deleteSection({ sectionId });
      toast.success("Section deleted successfully");
      onSuccess();
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to delete section");
      toast.error(errorMessage);
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    section,
    isDeleting,
    canDelete,
    handleDelete,
  };
}

/**
 * Component: Delete section confirmation dialog
 */
export default function DeleteSectionDialog({
  sectionId,
  testId,
  disabled = false,
}: DeleteSectionDialogProps) {
  const [open, setOpen] = useState(false);

  const { section, isDeleting, canDelete, handleDelete } = useDeleteSection(
    sectionId,
    testId,
    () => setOpen(false)
  );

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          rounded={false}
          variant="ghost"
          size="icon"
          disabled={disabled}
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <TrashIcon />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Section</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the section
            {section?.title && ` "${section.title}"`} and all questions within it from the test.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={!canDelete || isDeleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isDeleting ? "Deleting..." : "Delete Section"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
