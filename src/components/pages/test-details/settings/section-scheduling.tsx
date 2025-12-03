import { useEffect, useState, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CalendarDotsIcon } from "@phosphor-icons/react/dist/csr/CalendarDots";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { Switch } from "@/components/ui/switch";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { DateTimeRangePicker } from "../access/components/date-time-range-picker";
import { getErrorMessage } from "@/lib/utils";

type SchedulingSectionProps = {
  testId: string;
  initialStartAt?: number;
  initialEndAt?: number;
  isPublished?: boolean;
};

type SchedulingFormValues = {
  startDateTime: Date | undefined;
  endDateTime: Date | undefined;
};

export function SchedulingSection({
  testId,
  initialStartAt,
  initialEndAt,
  isPublished = false,
}: SchedulingSectionProps) {
  const [enabled, setEnabled] = useState(!!(initialStartAt && initialEndAt));
  const updateAccessSettings = useMutation(
    api.organizer.testAccess.updateAccessSettings
  );

  // Fetch sections to calculate total duration
  const sections = useQuery(api.organizer.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty, isValid },
  } = useForm<SchedulingFormValues>({
    defaultValues: {
      startDateTime: initialStartAt ? new Date(initialStartAt) : undefined,
      endDateTime: initialEndAt ? new Date(initialEndAt) : undefined,
    },
    mode: "onChange",
  });

  const startDateTime = watch("startDateTime");
  const endDateTime = watch("endDateTime");

  // Calculate validation warning
  const validationWarning = useMemo(() => {
    if (!startDateTime || !endDateTime || !sections) return null;

    const testWindowMinutes = Math.floor(
      (endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60)
    );

    const totalSectionDuration = sections.reduce(
      (sum, s) => sum + (s.duration || 0),
      0
    );

    if (totalSectionDuration > 0 && totalSectionDuration > testWindowMinutes) {
      return {
        totalSectionDuration,
        testWindowMinutes,
      };
    }

    return null;
  }, [startDateTime, endDateTime, sections]);

  useEffect(() => {
    if (initialStartAt && initialEndAt) {
      setEnabled(true);
      reset({
        startDateTime: new Date(initialStartAt),
        endDateTime: new Date(initialEndAt),
      });
    } else if (!initialStartAt && !initialEndAt) {
      // If schedule is cleared from backend, reset form and disable
      setEnabled(false);
      reset({
        startDateTime: undefined,
        endDateTime: undefined,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialStartAt, initialEndAt]);

  const onSubmit = async (data: SchedulingFormValues) => {
    if (!data.startDateTime || !data.endDateTime) {
      toast.error("Please select both start and end dates");
      return;
    }

    const start = data.startDateTime.getTime();
    const end = data.endDateTime.getTime();

    if (end <= start) {
      toast.error("End date must be after start date");
      return;
    }

    try {
      await updateAccessSettings({
        testId: testId as Id<"test">,
        scheduledStartAt: start,
        scheduledEndAt: end,
      });
      // Reset form to mark as not dirty after successful save
      reset(data);
      toast.success("Schedule saved successfully");
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to save schedule");
      toast.error(errorMessage);
      console.error("Error saving schedule:", error);
    }
  };

  const handleToggle = async (checked: boolean) => {
    setEnabled(checked);

    if (!checked) {
      // Disable scheduling
      try {
        await updateAccessSettings({
          testId: testId as Id<"test">,
          scheduledStartAt: null,
          scheduledEndAt: null,
        });
        reset({
          startDateTime: undefined,
          endDateTime: undefined,
        });
        toast.success("Scheduling disabled");
      } catch (error) {
        const errorMessage = getErrorMessage(
          error,
          "Failed to disable scheduling"
        );
        toast.error(errorMessage);
        console.error("Error disabling scheduling:", error);
        setEnabled(true); // Revert on error
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <CalendarDotsIcon className="size-4 text-blue-600" weight="fill" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium">Test Scheduling</h3>
              <p className="text-xs text-muted-foreground">
                {isPublished
                  ? "Cannot change schedule while test is published. Cancel or stop the test first."
                  : "Set when the test should be available"}
              </p>
            </div>
            <Switch
              id="scheduling-enabled"
              checked={enabled}
              onCheckedChange={handleToggle}
              disabled={isPublished}
            />
          </div>
        </div>
        <AnimatePresence>
          {enabled && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="p-4 space-y-4">
                <Controller
                  name="startDateTime"
                  control={control}
                  rules={{ required: "Start date is required" }}
                  render={({ field: startField }) => (
                    <Controller
                      name="endDateTime"
                      control={control}
                      rules={{
                        required: "End date is required",
                        validate: (value) => {
                          if (!value || !startDateTime) return true;
                          return (
                            value.getTime() > startDateTime.getTime() ||
                            "End date must be after start date"
                          );
                        },
                      }}
                      render={({ field: endField }) => (
                        <div className="space-y-2">
                          <Label>Test Schedule</Label>
                          <DateTimeRangePicker
                            startValue={startField.value}
                            endValue={endField.value}
                            onStartChange={startField.onChange}
                            onEndChange={endField.onChange}
                            minDate={new Date()}
                            disabled={isPublished}
                            className="max-w-sm"
                          />
                        </div>
                      )}
                    />
                  )}
                />

                {validationWarning && (
                  <Alert variant="destructive">
                    <WarningIcon className="h-4 w-4" />
                    <AlertDescription>
                      <div className="space-y-1">
                        <p className="font-medium">
                          Schedule conflict detected
                        </p>
                        <p className="text-sm">
                          Total section duration:{" "}
                          <strong>
                            {validationWarning.totalSectionDuration} min
                          </strong>
                        </p>
                        <p className="text-sm">
                          Test window:{" "}
                          <strong>
                            {validationWarning.testWindowMinutes} min
                          </strong>
                        </p>
                        <p className="text-sm mt-2">
                          Please extend the test schedule or reduce section
                          durations in the Questions tab.
                        </p>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
              <div className="px-4 py-3 border-t border flex justify-end bg-muted/30">
                <Button
                  type="submit"
                  disabled={
                    !startDateTime ||
                    !endDateTime ||
                    !isDirty ||
                    !isValid ||
                    isPublished ||
                    !!validationWarning
                  }
                  variant={isDirty && isValid && !validationWarning ? "default" : "secondary"}
                  className="rounded-lg"
                >
                  Save Changes
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
