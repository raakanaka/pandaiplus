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
  // Edit Section Title Dialog
  editingSectionId: Id<"testSection"> | null;
  editingSectionTitle: string;
  onEditingSectionTitleChange: (title: string) => void;
  onSaveSectionTitle: () => void;
  onCancelEditSectionTitle: () => void;

  // Edit Section Duration Dialog
  editingDurationSectionId: Id<"testSection"> | null;
  editingSectionDuration: number | undefined;
  onEditingSectionDurationChange: (duration: number | undefined) => void;
  onSaveSectionDuration: () => void;
  onCancelEditSectionDuration: () => void;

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
  onEditingSectionTitleChange,
  onSaveSectionTitle,
  onCancelEditSectionTitle,
  editingDurationSectionId,
  editingSectionDuration,
  onEditingSectionDurationChange,
  onSaveSectionDuration,
  onCancelEditSectionDuration,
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

  // Calculate current section's initial duration for duration dialog
  const currentDurationSection = sections?.find(s => s._id === editingDurationSectionId);
  const initialDuration = currentDurationSection?.duration;
  const isDurationChanged = editingSectionDuration !== initialDuration;

  // Check if changing duration would conflict with test window
  const hasScheduleConflict = (() => {
    if (!test?.scheduledStartAt || !test?.scheduledEndAt || !editingSectionDuration || !sections || !editingDurationSectionId) {
      return false;
    }

    const testWindowMinutes = Math.floor((test.scheduledEndAt - test.scheduledStartAt) / (1000 * 60));
    const otherSectionsDuration = sections
      .filter(s => s._id !== editingDurationSectionId)
      .reduce((sum, s) => sum + (s.duration || 0), 0);
    const totalDuration = otherSectionsDuration + editingSectionDuration;

    return totalDuration > testWindowMinutes;
  })();

  return (
    <>
      {/* Edit Section Title Dialog */}
      <Dialog
        open={editingSectionId !== null}
        onOpenChange={(open) => {
          if (!open) onCancelEditSectionTitle();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Section Title</DialogTitle>
            <DialogDescription>
              Update the section title
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="section-title">Section Title</Label>
              <Input
                id="section-title"
                value={editingSectionTitle}
                onChange={(e) => onEditingSectionTitleChange(e.target.value)}
                placeholder="Enter section title"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    onSaveSectionTitle();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onCancelEditSectionTitle}>
              Cancel
            </Button>
            <Button onClick={onSaveSectionTitle}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Section Duration Dialog */}
      <Dialog
        open={editingDurationSectionId !== null}
        onOpenChange={(open) => {
          if (!open) onCancelEditSectionDuration();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Section Duration</DialogTitle>
            <DialogDescription>
              Update the time limit for this section
            </DialogDescription>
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
              <Label htmlFor="section-duration">
                Duration (minutes)
                <span className="text-xs text-muted-foreground ml-2">Required - Time limit for this section</span>
              </Label>
              <Input
                id="section-duration"
                type="number"
                min="1"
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
                placeholder="Enter duration in minutes"
                disabled={testHasStarted && isDurationChanged}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !(testHasStarted && isDurationChanged)) {
                    onSaveSectionDuration();
                  }
                }}
              />
              <p className="text-xs text-muted-foreground">
                {testHasStarted && isDurationChanged
                  ? "Duration cannot be changed after test starts with participants"
                  : "Set the time limit for participants to complete this section"
                }
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onCancelEditSectionDuration}>
              Cancel
            </Button>
            <Button
              onClick={onSaveSectionDuration}
              disabled={testHasStarted && isDurationChanged}
            >
              Save Changes
            </Button>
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
