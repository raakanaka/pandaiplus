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
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { DateTimePicker } from "./components/date-time-picker";

type SchedulingSectionProps = {
  testId: string;
  initialStartAt?: number;
  initialEndAt?: number;
};

type SchedulingFormValues = {
  startDateTime: Date | undefined;
  endDateTime: Date | undefined;
};

export function SchedulingSection({
  testId,
  initialStartAt,
  initialEndAt,
}: SchedulingSectionProps) {
  const [enabled, setEnabled] = useState(!!(initialStartAt && initialEndAt));
  const publishTest = useMutation(api.organizer.test.publishTest);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty, isValid },
  } = useForm<SchedulingFormValues>({
    defaultValues: {
      startDateTime: initialStartAt ? new Date(initialStartAt) : undefined,
      endDateTime: initialEndAt ? new Date(initialEndAt) : undefined,
    },
    mode: "onChange",
  });

  const startDateTime = watch("startDateTime");
  const endDateTime = watch("endDateTime");

  const handleDurationPreset = (minutes: number) => {
    if (!startDateTime) {
      toast.error("Please select a start date first");
      return;
    }
    const newEndTime = new Date(startDateTime);
    newEndTime.setMinutes(newEndTime.getMinutes() + minutes);
    setValue("endDateTime", newEndTime, { shouldDirty: true, shouldValidate: true });
  };

  useEffect(() => {
    if (initialStartAt && initialEndAt) {
      setEnabled(true);
      reset({
        startDateTime: new Date(initialStartAt),
        endDateTime: new Date(initialEndAt),
      });
    }
  }, [initialStartAt, initialEndAt, reset]);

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
      await publishTest({
        testId: testId as Id<"test">,
        startOption: "schedule",
        scheduledStartAt: start,
        scheduledEndAt: end,
      });
      // Reset form to mark as not dirty after successful save
      reset(data);
      toast.success("Schedule saved successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to save schedule");
    }
  };

  const handleToggle = async (checked: boolean) => {
    setEnabled(checked);

    if (!checked) {
      // Disable scheduling
      try {
        await publishTest({
          testId: testId as Id<"test">,
          startOption: "now",
          scheduledStartAt: undefined,
          scheduledEndAt: undefined,
        });
        reset({
          startDateTime: undefined,
          endDateTime: undefined,
        });
        toast.success("Scheduling disabled");
      } catch (error: any) {
        toast.error(error.message || "Failed to disable scheduling");
        setEnabled(true); // Revert on error
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Card>
        <CardHeader>
          <CardTitle>Test Scheduling</CardTitle>
          <CardDescription>Set when the test should be available</CardDescription>
        </CardHeader>
        <AnimatePresence>
          {enabled && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Controller
                    name="startDateTime"
                    control={control}
                    rules={{ required: "Start date is required" }}
                    render={({ field }) => (
                      <DateTimePicker
                        label="Start Date & Time"
                        value={field.value}
                        onChange={field.onChange}
                        minDate={new Date()}
                      />
                    )}
                  />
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
                    render={({ field }) => (
                      <DateTimePicker
                        label="End Date & Time"
                        value={field.value}
                        onChange={field.onChange}
                        minDate={startDateTime || new Date()}
                      />
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Quick Duration</Label>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDurationPreset(30)}
                      disabled={!startDateTime}
                    >
                      30 min
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDurationPreset(60)}
                      disabled={!startDateTime}
                    >
                      1 hour
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDurationPreset(90)}
                      disabled={!startDateTime}
                    >
                      1.5 hours
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDurationPreset(120)}
                      disabled={!startDateTime}
                    >
                      2 hours
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDurationPreset(180)}
                      disabled={!startDateTime}
                    >
                      3 hours
                    </Button>
                  </div>
                </div>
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
              >
                Disable
              </Button>
              <Button
                type="submit"
                disabled={!startDateTime || !endDateTime || !isDirty || !isValid}
              >
                Save Schedule
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={() => handleToggle(true)}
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
