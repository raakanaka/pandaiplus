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
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { useState } from "react";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { getErrorMessage } from "@/lib/utils";

interface DeleteQuestionDialogProps {
  questionId: Id<"question">;
  disabled?: boolean;
}

/**
 * Hook: Manage question deletion
 */
function useDeleteQuestion(questionId: Id<"question">, onSuccess: () => void) {
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteQuestion = useMutation(api.organizer.question.deleteById);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteQuestion({ id: questionId });
      toast.success("Question deleted successfully");
      onSuccess();
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to delete question");
      toast.error(errorMessage);
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    isDeleting,
    handleDelete,
  };
}

/**
 * Component: Delete question confirmation dialog
 */
export default function DeleteQuestionDialog({
  questionId,
  disabled = false,
}: DeleteQuestionDialogProps) {
  const [open, setOpen] = useState(false);

  const { isDeleting, handleDelete } = useDeleteQuestion(questionId, () => setOpen(false));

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
          <AlertDialogTitle>Delete Question</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the question from the test.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isDeleting ? "Deleting..." : "Delete Question"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
