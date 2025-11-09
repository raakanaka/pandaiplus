import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Info } from "lucide-react";
import type { Id, DataModel } from "@convex/_generated/dataModel";

interface ManagementDialogsProps {
  // Edit Section Dialog
  editingSectionId: Id<"testSection"> | null;
  editingSectionTitle: string;
  editingSectionDuration: number | undefined;
  onEditingSectionTitleChange: (title: string) => void;
  onEditingSectionDurationChange: (duration: number | undefined) => void;
  onSaveSection: () => void;
  onCancelEditSection: () => void;

  // Test data for validation warnings
  test?: DataModel["test"]["document"] | null;
  sections?: Array<{ _id: Id<"testSection">; duration?: number }>;

  // Delete Section Dialog
  selectedSectionToDelete: Id<"testSection"> | null;
  onConfirmDeleteSection: () => void;
  onCancelDeleteSection: () => void;
  sectionToDeleteTitle?: string;

  // Delete Question Dialog
  selectedQuestionToDelete: Id<"question"> | null;
  onConfirmDeleteQuestion: () => void;
  onCancelDeleteQuestion: () => void;
}

export default function ManagementDialogs({
  editingSectionId,
  editingSectionTitle,
  editingSectionDuration,
  onEditingSectionTitleChange,
  onEditingSectionDurationChange,
  onSaveSection,
  onCancelEditSection,
  test,
  sections,
  selectedSectionToDelete,
  onConfirmDeleteSection,
  onCancelDeleteSection,
  sectionToDeleteTitle,
  selectedQuestionToDelete,
  onConfirmDeleteQuestion,
  onCancelDeleteQuestion,
}: ManagementDialogsProps) {
  // Check if test has started and has active participants
  const now = Date.now();
  const testHasStarted = Boolean(test?.isPublished && test?.scheduledStartAt && test.scheduledStartAt <= now);

  // Calculate current section's initial duration
  const currentSection = sections?.find(s => s._id === editingSectionId);
  const initialDuration = currentSection?.duration;
  const isDurationChanged = editingSectionDuration !== initialDuration;

  // Check if changing duration would conflict with test window
  const hasScheduleConflict = (() => {
    if (!test?.scheduledStartAt || !test?.scheduledEndAt || !editingSectionDuration || !sections) {
      return false;
    }

    const testWindowMinutes = Math.floor((test.scheduledEndAt - test.scheduledStartAt) / (1000 * 60));
    const otherSectionsDuration = sections
      .filter(s => s._id !== editingSectionId)
      .reduce((sum, s) => sum + (s.duration || 0), 0);
    const totalDuration = otherSectionsDuration + editingSectionDuration;

    return totalDuration > testWindowMinutes;
  })();

  return (
    <>
      {/* Edit Section Dialog */}
      <Dialog
        open={editingSectionId !== null}
        onOpenChange={(open) => {
          if (!open) onCancelEditSection();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Section</DialogTitle>
            <DialogDescription>Update the section title and duration</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Warning if test has started */}
            {testHasStarted && isDurationChanged && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Cannot change duration - test has started and may have active participants. This ensures all participants have a fair experience.
                </AlertDescription>
              </Alert>
            )}

            {/* Info about schedule conflict */}
            {!testHasStarted && hasScheduleConflict && (
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  This duration exceeds the test's scheduled window. You'll need to extend the test schedule or reduce section durations.
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="section-title">Section Title</Label>
              <Input
                id="section-title"
                value={editingSectionTitle}
                onChange={(e) => onEditingSectionTitleChange(e.target.value)}
                placeholder="Enter section title"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !testHasStarted) {
                    onSaveSection();
                  }
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="section-duration">
                Duration (minutes)
                <span className="text-xs text-muted-foreground ml-2">Optional - Max time limit for this section</span>
              </Label>
              <Input
                id="section-duration"
                type="number"
                min="0"
                value={editingSectionDuration ?? ""}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "") {
                    onEditingSectionDurationChange(undefined);
                  } else {
                    const numValue = parseInt(value);
                    if (!isNaN(numValue) && numValue >= 0) {
                      onEditingSectionDurationChange(numValue);
                    }
                  }
                }}
                placeholder="Leave empty for no time limit"
                disabled={testHasStarted && isDurationChanged}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !testHasStarted) {
                    onSaveSection();
                  }
                }}
              />
              <p className="text-xs text-muted-foreground">
                {testHasStarted && isDurationChanged
                  ? "Duration cannot be changed after test starts with participants"
                  : "Leave empty if you don't want to set a time limit for this section"
                }
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onCancelEditSection}>
              Cancel
            </Button>
            <Button onClick={onSaveSection}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Section Dialog */}
      <AlertDialog
        open={selectedSectionToDelete !== null}
        onOpenChange={(open) => {
          if (!open) onCancelDeleteSection();
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Section</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            section {sectionToDeleteTitle && `"${sectionToDeleteTitle}"`} and
            all questions within it from the test.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onConfirmDeleteSection}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Section
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Question Dialog */}
      <AlertDialog
        open={selectedQuestionToDelete !== null}
        onOpenChange={(open) => {
          if (!open) onCancelDeleteQuestion();
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            question from the test.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmDeleteQuestion}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
