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
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { CalendarCheckIcon } from "@phosphor-icons/react/dist/csr/CalendarCheck";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { format } from "date-fns";
import { useState, useMemo, useEffect } from "react";
import { toast } from "sonner";
import { DateTimeRangePicker } from "@/components/pages/test-details/access/components/date-time-range-picker";
import { useNavigate } from "@tanstack/react-router";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

type DialogScheduleLaterProps = {
  testId: string;
  children: React.ReactNode;
  showSaveOnly?: boolean;
  onSaveSuccess?: () => void;
};

export function DialogScheduleLater({
  testId,
  children,
  showSaveOnly = false,
  onSaveSuccess,
}: DialogScheduleLaterProps) {
  const navigate = useNavigate();
  const { handleError } = useConvexErrorHandler();
  const [open, setOpen] = useState(false);
  const [startDateTime, setStartDateTime] = useState<Date | undefined>(undefined);
  const [endDateTime, setEndDateTime] = useState<Date | undefined>(undefined);
  const [isPublishing, setIsPublishing] = useState(false);

  const publishTest = useMutation(api.organizer.test.publishTest);
  const updateAccessSettings = useMutation(api.organizer.testAccess.updateAccessSettings);

  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  const sections = useQuery(api.organizer.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  const accessSettings = useQuery(api.organizer.testAccess.getAccessSettings, {
    testId: testId as Id<"test">,
  });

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

  const totalSectionDuration = sections?.reduce((sum, s) => sum + (s.duration || 0), 0) || 0;
  const useSectionDurations = test?.useSectionDurations || false;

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
        await updateAccessSettings({
          testId: testId as Id<"test">,
          scheduledStartAt: startDateTime.getTime(),
          scheduledEndAt: endDateTime.getTime(),
        });

        toast.success("Schedule saved successfully!");
        setOpen(false);
        onSaveSuccess?.();
      } else {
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
      handleError(error);
    } finally {
      setIsPublishing(false);
    }
  };

  const isValid = startDateTime && endDateTime && timeValidation.valid && !validationWarning;

  const durationMinutes = startDateTime && endDateTime
    ? Math.floor((endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60))
    : 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Schedule Test</DialogTitle>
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
            <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-3">
              <div className="flex items-start gap-2">
                <WarningCircleIcon className="size-4 text-destructive shrink-0 mt-0.5" weight="fill" />
                <p className="text-sm text-destructive">{timeValidation.message}</p>
              </div>
            </div>
          )}

          {/* Section duration validation warning */}
          {validationWarning && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-3">
              <div className="flex items-start gap-2">
                <WarningCircleIcon className="size-4 text-destructive shrink-0 mt-0.5" weight="fill" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-destructive">Schedule conflict</p>
                  <p className="text-sm text-destructive/80">
                    Sections need {validationWarning.totalSectionDuration} min, but window is only {validationWarning.testWindowMinutes} min.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Schedule Preview */}
          {(startDateTime || endDateTime) && (
            <div className="rounded-lg border bg-muted/30 p-3 space-y-3">
              <p className="text-sm font-medium">Preview</p>

              <div className="flex items-center gap-2 text-sm">
                <div className="flex-1 px-3 py-2 rounded-md bg-background border">
                  <p className="text-xs text-muted-foreground mb-0.5">Start</p>
                  <p className="font-medium">
                    {startDateTime ? format(startDateTime, "MMM d, h:mm a") : "–"}
                  </p>
                </div>
                <ArrowRightIcon className="size-4 text-muted-foreground shrink-0" />
                <div className="flex-1 px-3 py-2 rounded-md bg-background border">
                  <p className="text-xs text-muted-foreground mb-0.5">End</p>
                  <p className="font-medium">
                    {endDateTime ? format(endDateTime, "MMM d, h:mm a") : "–"}
                  </p>
                </div>
              </div>

              {startDateTime && endDateTime && durationMinutes > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Duration:</span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 font-medium">
                    {durationMinutes >= 60
                      ? `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`
                      : `${durationMinutes} min`
                    }
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isPublishing}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleSave} disabled={!isValid || isPublishing}>
            <CalendarCheckIcon className="size-4" />
            {isPublishing
              ? showSaveOnly ? "Saving..." : "Scheduling..."
              : showSaveOnly ? "Save Schedule" : "Schedule & Publish"
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
