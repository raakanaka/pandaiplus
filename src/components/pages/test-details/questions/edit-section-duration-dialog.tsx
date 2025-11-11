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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { InfoIcon } from "@phosphor-icons/react/dist/csr/Info";
import { useState, useEffect, useMemo } from "react";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";

interface EditSectionDurationDialogProps {
  sectionId: Id<"testSection">;
  testId: Id<"test">;
  disabled: boolean;
}

/**
 * Utility: Calculate if test has started
 */
function isTestStarted(test: { isPublished?: boolean; scheduledStartAt?: number } | null | undefined): boolean {
  if (!test?.isPublished || !test?.scheduledStartAt) return false;
  return test.scheduledStartAt <= Date.now();
}

/**
 * Utility: Calculate total test window in minutes
 */
function getTestWindowMinutes(test: { scheduledStartAt?: number; scheduledEndAt?: number } | null | undefined): number | null {
  if (!test?.scheduledStartAt || !test?.scheduledEndAt) return null;
  return Math.floor((test.scheduledEndAt - test.scheduledStartAt) / (1000 * 60));
}

/**
 * Utility: Calculate total duration excluding current section
 */
function getOtherSectionsDuration(
  sections: Array<{ _id: Id<"testSection">; duration?: number }> | undefined,
  excludeSectionId: Id<"testSection">
): number {
  if (!sections) return 0;
  return sections
    .filter((s) => s._id !== excludeSectionId)
    .reduce((sum, s) => sum + (s.duration || 0), 0);
}

/**
 * Utility: Check if new duration would exceed test window
 */
function hasScheduleConflict(
  test: { scheduledStartAt?: number; scheduledEndAt?: number } | null | undefined,
  sections: Array<{ _id: Id<"testSection">; duration?: number }> | undefined,
  sectionId: Id<"testSection">,
  newDuration: number
): boolean {
  const testWindow = getTestWindowMinutes(test);
  if (testWindow === null || !sections || !newDuration) return false;

  const otherSectionsDuration = getOtherSectionsDuration(sections, sectionId);
  const totalDuration = otherSectionsDuration + newDuration;

  return totalDuration > testWindow;
}

/**
 * Hook: Manage section duration validation and state
 */
function useSectionDurationValidation(
  sectionId: Id<"testSection">,
  testId: Id<"test">,
  duration: number
) {
  const test = useQuery(api.organizer.test.getTestById, { testId });
  const sections = useQuery(api.organizer.testSection.getByTestId, { testId });

  const testHasStarted = useMemo(() => isTestStarted(test), [test]);

  const scheduleConflict = useMemo(
    () => hasScheduleConflict(test, sections, sectionId, duration),
    [test, sections, sectionId, duration]
  );

  return {
    test,
    sections,
    testHasStarted,
    scheduleConflict,
    isLoading: sections === undefined,
  };
}

/**
 * Hook: Manage section duration form state
 */
function useSectionDurationForm(
  section: { duration?: number; title?: string } | null | undefined,
  sectionId: Id<"testSection">,
  onSuccess: () => void
) {
  const [duration, setDuration] = useState<number>(0);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const updateSection = useMutation(api.organizer.testSection.update);

  // Sync duration with section data
  useEffect(() => {
    if (section) {
      setDuration(section.duration || 0);
      setIsDirty(false);
    }
  }, [section]);

  const handleDurationChange = (value: number) => {
    setDuration(value);
    setIsDirty(value !== (section?.duration || 0));
  };

  const handleSave = async () => {
    if (!section) return;

    setIsSaving(true);
    try {
      await updateSection({
        sectionId,
        data: {
          title: section.title || "",
          duration,
        },
      });
      toast.success("Section duration updated successfully");
      setIsDirty(false);
      onSuccess();
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to update section duration");
      toast.error(errorMessage);
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    duration,
    isDirty,
    isSaving,
    handleDurationChange,
    handleSave,
  };
}

/**
 * Component: Edit section duration dialog
 */
export default function EditSectionDurationDialog({
  sectionId,
  testId,
  disabled,
}: EditSectionDurationDialogProps) {
  const [open, setOpen] = useState(false);
  const section = useQuery(api.organizer.testSection.getById, { sectionId });

  const { duration, isDirty, isSaving, handleDurationChange, handleSave } = useSectionDurationForm(
    section,
    sectionId,
    () => setOpen(false)
  );

  const { sections, testHasStarted, scheduleConflict, isLoading } = useSectionDurationValidation(
    sectionId,
    testId,
    duration
  );

  const canSave = !(testHasStarted && isDirty);
  const currentSection = sections?.find((s) => s._id === sectionId);
  const displayText = currentSection?.duration ? `${currentSection.duration}min` : "Set Duration";

  // Don't render if disabled or still loading
  if (disabled || isLoading) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button rounded={false} variant="ghost" disabled={disabled}>
          <ClockIcon />
          {displayText}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Section Duration</DialogTitle>
          <DialogDescription>Update the time limit for this section</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Validation Alerts */}
          {testHasStarted && isDirty && (
            <Alert variant="destructive">
              <WarningIcon className="h-4 w-4" />
              <AlertDescription>
                Cannot change duration - test has started and may have active participants. This
                ensures all participants have a fair experience.
              </AlertDescription>
            </Alert>
          )}

          {scheduleConflict && (
            <Alert variant={"destructive"}>
              <InfoIcon className="h-4 w-4" />
              <AlertDescription>
                This duration exceeds the test's scheduled window. You'll need to extend the test
                schedule or reduce section durations.
              </AlertDescription>
            </Alert>
          )}

          {/* Form Input */}
          <div className="space-y-2">
            <Label htmlFor="section-duration">
              Duration (minutes)
              <span className="text-xs text-muted-foreground ml-2">
                Required - Time limit for this section
              </span>
            </Label>
            <Input
              id="section-duration"
              type="number"
              min="1"
              value={duration || ""}
              onChange={(e) => handleDurationChange(Number(e.target.value))}
              placeholder="Enter duration in minutes"
              disabled={!canSave || isSaving}
              onKeyDown={(e) => e.key === "Enter" && canSave && !isSaving && handleSave()}
            />
            <p className="text-xs text-muted-foreground">
              {testHasStarted && isDirty
                ? "Duration cannot be changed after test starts with participants"
                : "Set the time limit for participants to complete this section"}
            </p>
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
