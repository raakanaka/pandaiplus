import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Calendar as CalendarIcon, Check, Plus } from "lucide-react";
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

export function SchedulingSection({
  testId,
  initialStartAt,
  initialEndAt,
}: SchedulingSectionProps) {
  const [enabled, setEnabled] = useState(!!(initialStartAt && initialEndAt));
  const [startDateTime, setStartDateTime] = useState<Date | undefined>(
    initialStartAt ? new Date(initialStartAt) : undefined,
  );
  const [endDateTime, setEndDateTime] = useState<Date | undefined>(
    initialEndAt ? new Date(initialEndAt) : undefined,
  );

  const publishTest = useMutation(api.organizer.test.publishTest);

  useEffect(() => {
    if (initialStartAt && initialEndAt) {
      setEnabled(true);
      setStartDateTime(new Date(initialStartAt));
      setEndDateTime(new Date(initialEndAt));
    }
  }, [initialStartAt, initialEndAt]);

  const handleSave = async () => {
    if (!startDateTime || !endDateTime) {
      toast.error("Please select both start and end dates");
      return;
    }

    const start = startDateTime.getTime();
    const end = endDateTime.getTime();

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
        setStartDateTime(undefined);
        setEndDateTime(undefined);
        toast.success("Scheduling disabled");
      } catch (error: any) {
        toast.error(error.message || "Failed to disable scheduling");
        setEnabled(true); // Revert on error
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Test Scheduling</CardTitle>
          <Button
            variant={enabled ? "secondary" : "default"}
            onClick={() => handleToggle(!enabled)}
          >
            {enabled ? (
              <>
                <Check className="size-4 mr-1" />
                Enabled
              </>
            ) : (
              <>
                <Plus className="size-4 mr-1" />
                Enable
              </>
            )}
          </Button>
        </div>
        <CardDescription>Set when the test should be available</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <AnimatePresence>
          {enabled && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              <DateTimePicker
                label="Start Date & Time"
                value={startDateTime}
                onChange={setStartDateTime}
              />
              <DateTimePicker
                label="End Date & Time"
                value={endDateTime}
                onChange={setEndDateTime}
              />
              <Button
                onClick={handleSave}
                disabled={!startDateTime || !endDateTime}
                className="w-full"
              >
                Save Schedule
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
