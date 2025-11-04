import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Calendar as CalendarIcon, XCircle } from "lucide-react";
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

export function SchedulingSection({ testId, initialStartAt, initialEndAt }: SchedulingSectionProps) {
  const [enabled, setEnabled] = useState(!!(initialStartAt && initialEndAt));
  const [startDate, setStartDate] = useState<Date | undefined>(
    initialStartAt ? new Date(initialStartAt) : undefined
  );
  const [startTime, setStartTime] = useState("10:00:00");
  const [endDate, setEndDate] = useState<Date | undefined>(
    initialEndAt ? new Date(initialEndAt) : undefined
  );
  const [endTime, setEndTime] = useState("18:00:00");
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);

  const publishTest = useMutation(api.organizer.test.publishTest);

  useEffect(() => {
    if (initialStartAt && initialEndAt) {
      setEnabled(true);
      const start = new Date(initialStartAt);
      const end = new Date(initialEndAt);
      setStartDate(start);
      setStartTime(start.toTimeString().split(" ")[0]);
      setEndDate(end);
      setEndTime(end.toTimeString().split(" ")[0]);
    }
  }, [initialStartAt, initialEndAt]);

  const handleSave = async () => {
    if (!startDate || !endDate) return;

    const [sH, sM, sS] = startTime.split(":");
    const start = new Date(startDate);
    start.setHours(parseInt(sH), parseInt(sM), parseInt(sS || "0"));

    const [eH, eM, eS] = endTime.split(":");
    const end = new Date(endDate);
    end.setHours(parseInt(eH), parseInt(eM), parseInt(eS || "0"));

    try {
      await publishTest({
        testId: testId as Id<"test">,
        startOption: "schedule",
        scheduledStartAt: start.getTime(),
        scheduledEndAt: end.getTime(),
      });
      toast.success("Schedule saved");
    } catch (error: any) {
      toast.error(error.message || "Failed to save schedule");
    }
  };

  const handleDisable = async () => {
    setEnabled(false);
    setStartDate(undefined);
    setEndDate(undefined);
    try {
      await publishTest({
        testId: testId as Id<"test">,
        startOption: "now",
        scheduledStartAt: undefined,
        scheduledEndAt: undefined,
      });
      toast.success("Scheduling disabled");
    } catch (error: any) {
      toast.error(error.message || "Failed to disable scheduling");
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CalendarIcon className="size-5" />
          <CardTitle>Test Scheduling</CardTitle>
        </div>
        <CardDescription>Set when the test should be available</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="enable-scheduling">Enable scheduling</Label>
          <Switch id="enable-scheduling" checked={enabled} onCheckedChange={setEnabled} />
        </div>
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
                date={startDate}
                time={startTime}
                datePickerOpen={startDateOpen}
                onDateChange={setStartDate}
                onTimeChange={setStartTime}
                onDatePickerOpenChange={setStartDateOpen}
              />
              <DateTimePicker
                label="End Date & Time"
                date={endDate}
                time={endTime}
                datePickerOpen={endDateOpen}
                onDateChange={setEndDate}
                onTimeChange={setEndTime}
                onDatePickerOpenChange={setEndDateOpen}
              />
              <div className="flex gap-2">
                <Button onClick={handleSave} disabled={!startDate || !endDate} className="flex-1">
                  Save Schedule
                </Button>
                <Button variant="outline" onClick={handleDisable} className="flex-1">
                  <XCircle className="mr-2 size-4" />
                  Disable
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
