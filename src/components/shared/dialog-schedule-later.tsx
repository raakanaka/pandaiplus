import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { format } from "date-fns";
import { useState, useMemo, useEffect } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { DateTimeRangePicker } from "@/components/pages/test-details/access/components/date-time-range-picker";
import { useNavigate } from "@tanstack/react-router";

type DialogScheduleLaterProps = {
  testId: string;
  children: React.ReactNode;
  showSaveOnly?: boolean; // If true, show "Save" button instead of "Schedule & Publish"
  onSaveSuccess?: () => void; // Callback after saving schedule
};

export function DialogScheduleLater({
  testId,
  children,
  showSaveOnly = false,
  onSaveSuccess,
}: DialogScheduleLaterProps) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [startDateTime, setStartDateTime] = useState<Date | undefined>(undefined);
  const [endDateTime, setEndDateTime] = useState<Date | undefined>(undefined);
  const [isPublishing, setIsPublishing] = useState(false);

  const publishTest = useMutation(api.organizer.test.publishTest);
  const updateAccessSettings = useMutation(api.organizer.testAccess.updateAccessSettings);

  // Fetch test data
  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  const sections = useQuery(api.organizer.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  const accessSettings = useQuery(api.organizer.testAccess.getAccessSettings, {
    testId: testId as Id<"test">,
  });

  // Load existing schedule when dialog opens or when accessSettings changes
  useEffect(() => {
    if (open && accessSettings) {
      if (accessSettings.scheduledStartAt) {
        setStartDateTime(new Date(accessSettings.scheduledStartAt));
      }
      if (accessSettings.scheduledEndAt) {
        setEndDateTime(new Date(accessSettings.scheduledEndAt));
      }
    }
  }, [open, accessSettings]);

  // Calculate values
  const totalSectionDuration = sections?.reduce((sum, s) => sum + (s.duration || 0), 0) || 0;
  const useSectionDurations = test?.useSectionDurations || false;

  // Validate schedule against section durations
  const validationWarning = useMemo(() => {
    if (!startDateTime || !endDateTime || !useSectionDurations || totalSectionDuration === 0) {
      return null;
    }

    const testWindowMinutes = Math.floor(
      (endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60)
    );

    if (totalSectionDuration > testWindowMinutes) {
      return {
        totalSectionDuration,
        testWindowMinutes,
      };
    }

    return null;
  }, [startDateTime, endDateTime, totalSectionDuration, useSectionDurations]);

  // Validate times
  const timeValidation = useMemo(() => {
    const now = Date.now();

    if (startDateTime && startDateTime.getTime() < now) {
      return { valid: false, message: "Start time cannot be in the past" };
    }

    if (endDateTime && endDateTime.getTime() < now) {
      return { valid: false, message: "End time cannot be in the past" };
    }

    if (startDateTime && endDateTime && endDateTime.getTime() <= startDateTime.getTime()) {
      return { valid: false, message: "End time must be after start time" };
    }

    return { valid: true, message: null };
  }, [startDateTime, endDateTime]);

  const handleSave = async () => {
    if (!startDateTime || !endDateTime) {
      toast.error("Please select both start and end times");
      return;
    }

    if (!timeValidation.valid) {
      toast.error(timeValidation.message || "Invalid schedule");
      return;
    }

    if (validationWarning) {
      toast.error(
        `Schedule is too short. Need at least ${totalSectionDuration} minutes for all sections.`
      );
      return;
    }

    setIsPublishing(true);

    try {
      if (showSaveOnly) {
        // Save schedule without publishing
        await updateAccessSettings({
          testId: testId as Id<"test">,
          scheduledStartAt: startDateTime.getTime(),
          scheduledEndAt: endDateTime.getTime(),
        });

        toast.success("Schedule saved successfully!");
        setOpen(false);
        onSaveSuccess?.();
      } else {
        // Publish with schedule
        await publishTest({
          testId: testId as Id<"test">,
          startOption: "schedule",
          scheduledStartAt: startDateTime.getTime(),
          scheduledEndAt: endDateTime.getTime(),
        });

        toast.success("Test scheduled successfully!");
        setOpen(false);
        navigate({ to: "/app/tests/$testId/monitor", params: { testId } });
      }
    } catch (error) {
      const errorMessage = getErrorMessage(
        error,
        showSaveOnly ? "Failed to save schedule" : "Failed to schedule test"
      );
      toast.error(errorMessage);
      console.error("Error saving/scheduling:", error);
    } finally {
      setIsPublishing(false);
    }
  };

  const isValid = startDateTime && endDateTime && timeValidation.valid && !validationWarning;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Schedule Test
          </DialogTitle>
          <DialogDescription>
            Set when the test should start and end. The test will automatically begin and end at the scheduled times.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Date Time Range Picker */}
          <DateTimeRangePicker
            label="Test Schedule"
            startValue={startDateTime}
            endValue={endDateTime}
            onStartChange={setStartDateTime}
            onEndChange={setEndDateTime}
            minDate={new Date()}
          />

          {/* Time validation error */}
          {!timeValidation.valid && timeValidation.message && (
            <Alert variant="destructive">
              <WarningIcon className="h-4 w-4" />
              <AlertDescription>{timeValidation.message}</AlertDescription>
            </Alert>
          )}

          {/* Section duration validation warning */}
          {validationWarning && (
            <Alert variant="destructive">
              <WarningIcon className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-1">
                  <p className="font-medium">Schedule conflict detected</p>
                  <p className="text-sm">
                    Total section duration: <strong>{validationWarning.totalSectionDuration} min</strong>
                  </p>
                  <p className="text-sm">
                    Test window: <strong>{validationWarning.testWindowMinutes} min</strong>
                  </p>
                  <p className="text-sm mt-2">
                    Please extend the test schedule or reduce section durations in the Questions tab.
                  </p>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Test Schedule Info */}
          <div className="rounded-lg border bg-muted/50 p-4 space-y-3">
            <p className="text-sm font-medium">Test Schedule</p>

            <div className="space-y-2">
              {/* Start Time */}
              <div className="flex items-start gap-2">
                <CalendarIcon className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Starts</p>
                  <p className="text-sm font-medium">
                    {startDateTime ? format(startDateTime, "EEE, MMM d, yyyy 'at' h:mm a") : "–"}
                  </p>
                </div>
              </div>

              {/* End Time */}
              <div className="flex items-start gap-2">
                <ClockIcon className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Ends</p>
                  <p className="text-sm font-medium">
                    {endDateTime ? format(endDateTime, "EEE, MMM d, yyyy 'at' h:mm a") : "–"}
                  </p>
                  {startDateTime && endDateTime ? (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Duration: {Math.floor((endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60))} minutes
                    </p>
                  ): (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Duration: -
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isPublishing}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleSave} disabled={!isValid || isPublishing}>
            {isPublishing
              ? showSaveOnly
                ? "Saving..."
                : "Scheduling..."
              : showSaveOnly
              ? "Save Schedule"
              : "Schedule & Publish"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
