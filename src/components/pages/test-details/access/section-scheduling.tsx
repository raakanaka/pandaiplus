import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { DateTimeRangePicker } from "./components/date-time-range-picker";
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
  const updateAccessSettings = useMutation(api.organizer.testAccess.updateAccessSettings);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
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
        const errorMessage = getErrorMessage(error, "Failed to disable scheduling");
        toast.error(errorMessage);
        console.error("Error disabling scheduling:", error);
        setEnabled(true); // Revert on error
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Card>
        <CardHeader>
          <CardTitle>Test Scheduling</CardTitle>
          <CardDescription>
            {isPublished
              ? "Cannot change schedule while test is published. Cancel or stop the test first."
              : "Set when the test should be available"
            }
          </CardDescription>
        </CardHeader>
        <AnimatePresence>
          {enabled && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <CardContent className="space-y-4">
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
                        <DateTimeRangePicker
                          label="Test Schedule"
                          startValue={startField.value}
                          endValue={endField.value}
                          onStartChange={startField.onChange}
                          onEndChange={endField.onChange}
                          minDate={new Date()}
                          disabled={isPublished}
                          className="max-w-sm"
                        />
                      )}
                    />
                  )}
                />
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
        <CardFooter className="px-6 py-4 flex justify-end gap-2">
          {enabled ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleToggle(false)}
                disabled={isPublished}
              >
                Disable
              </Button>
              <Button
                type="submit"
                disabled={!startDateTime || !endDateTime || !isDirty || !isValid || isPublished}
              >
                Save Schedule
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={() => handleToggle(true)}
              disabled={isPublished}
            >
              <Plus className="size-4 mr-1" />
              Enable
            </Button>
          )}
        </CardFooter>
      </Card>
    </form>
  );
}
