import { useState, useMemo } from "react";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { ShieldIcon } from "@phosphor-icons/react/dist/csr/Shield";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import { QuestionIcon } from "@phosphor-icons/react/dist/csr/Question";
import { InfinityIcon } from "@phosphor-icons/react/dist/csr/Infinity";
import { format } from "date-fns";
import { Link, useParams } from "@tanstack/react-router";
import { DateTimeRangePicker } from "./access/components/date-time-range-picker";
import { DateTimePicker } from "./access/components/date-time-picker";
import { toast } from "sonner";
import { useQuery } from "convex-helpers/react/cache";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { getErrorMessage } from "@/lib/utils";

export function StartTestDialog() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const [reviewOpen, setReviewOpen] = useState(false);
  const [endTimeOpen, setEndTimeOpen] = useState(false);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [noEndTime, setNoEndTime] = useState(false);
  const [endTimeDate, setEndTimeDate] = useState<Date | undefined>(undefined);
  const [startDateTime, setStartDateTime] = useState<Date | undefined>(
    undefined
  );
  const [endDateTime, setEndDateTime] = useState<Date | undefined>(undefined);
  const [isPublishing, setIsPublishing] = useState(false);

  // Fetch test data
  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  const accessSettings = useQuery(api.organizer.testAccess.getAccessSettings, {
    testId: testId as Id<"test">,
  });

  // Fetch sections with questions
  const sections = useQuery(api.organizer.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  // Calculate derived values
  const questionCount =
    sections?.reduce(
      (sum, section) => sum + (section.numOfQuestions || 0),
      0
    ) || 0;
  const hasQuestions = questionCount > 0;
  const sectionCount = sections?.length || 0;

  const hasSchedule = !!(
    accessSettings?.scheduledStartAt && accessSettings?.scheduledEndAt
  );
  const scheduledStart = accessSettings?.scheduledStartAt
    ? new Date(accessSettings.scheduledStartAt)
    : undefined;
  const scheduledEnd = accessSettings?.scheduledEndAt
    ? new Date(accessSettings.scheduledEndAt)
    : undefined;

  const accessType = test?.access || "public";
  const hasPassword = !!accessSettings?.password;

  const isAlreadyPublished = !!test?.heldAt;

  // Mutations
  const publishTest = useMutation(api.organizer.test.publishTest);

  // Calculate schedule validation warning for the schedule dialog
  const scheduleValidationWarning = useMemo(() => {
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

  // Calculate warnings
  const now = new Date();
  const scheduleInPast = scheduledStart ? scheduledStart < now : false;
  const hasValidSchedule = hasSchedule && !scheduleInPast;

  const errors = [];
  const warnings = [];

  if (!hasQuestions) {
    errors.push(
      "No questions added yet. Add questions before publishing the test."
    );
  }

  if (scheduleInPast) {
    warnings.push(
      "Your scheduled start time is in the past. Update the schedule or start now."
    );
  }

  if (isAlreadyPublished) {
    warnings.push(
      "This test is already published. Starting again will override current settings."
    );
  }

  const hasErrors = errors.length > 0;

  const handleStartTest = () => {
    setReviewOpen(false);
    setEndTimeOpen(true);
  };

  const handleStartWithSchedule = () => {
    setReviewOpen(false);
    setScheduleDialogOpen(true);
  };

  const handlePublishWithExistingSchedule = async () => {
    if (!scheduledStart || !scheduledEnd) {
      toast.error("Invalid schedule configuration");
      return;
    }

    setIsPublishing(true);
    try {
      await publishTest({
        testId: testId as Id<"test">,
        startOption: "schedule",
        scheduledStartAt: scheduledStart.getTime(),
        scheduledEndAt: scheduledEnd.getTime(),
      });
      toast.success("Test published with existing schedule!");
      setReviewOpen(false);
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to publish test");
      toast.error(errorMessage);
      console.error("Error publishing test:", error);
    } finally {
      setIsPublishing(false);
    }
  };

  const handlePublishNow = async () => {
    if (!noEndTime && !endTimeDate) {
      toast.error("Please select an end time or choose no end time");
      return;
    }

    const endTime = noEndTime ? undefined : endTimeDate?.getTime();

    setIsPublishing(true);
    try {
      await publishTest({
        testId: testId as Id<"test">,
        startOption: "now",
        scheduledEndAt: endTime,
      });
      toast.success("Test started successfully!");
      setEndTimeOpen(false);
      setEndTimeDate(undefined);
      setNoEndTime(false);
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to start test");
      toast.error(errorMessage);
      console.error("Error starting test:", error);
    } finally {
      setIsPublishing(false);
    }
  };

  const handlePublishWithSchedule = async () => {
    if (!startDateTime || !endDateTime) {
      toast.error("Please select both start and end dates");
      return;
    }

    if (endDateTime <= startDateTime) {
      toast.error("End date must be after start date");
      return;
    }

    setIsPublishing(true);
    try {
      await publishTest({
        testId: testId as Id<"test">,
        startOption: "schedule",
        scheduledStartAt: startDateTime.getTime(),
        scheduledEndAt: endDateTime.getTime(),
      });
      toast.success("Test scheduled successfully!");
      setScheduleDialogOpen(false);
      setStartDateTime(undefined);
      setEndDateTime(undefined);
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to schedule test");
      toast.error(errorMessage);
      console.error("Error scheduling test:", error);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <>
      {/* Review Dialog */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogTrigger asChild>
          <Button>Start Test</Button>
        </DialogTrigger>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Review & Publish Test</DialogTitle>
            <DialogDescription>
              Review your test configuration before making it available
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            {/* Errors */}
            {errors.map((error, index) => (
              <Alert key={index} variant="destructive" className="py-2">
                <WarningCircleIcon className="size-4" />
                <AlertDescription className="text-sm">{error}</AlertDescription>
              </Alert>
            ))}

            {/* Warnings */}
            {warnings.map((warning, index) => (
              <Alert key={index} className="py-2">
                <WarningIcon className="size-4" />
                <AlertDescription className="text-sm">
                  {warning}
                </AlertDescription>
              </Alert>
            ))}

            {/* Test Summary */}
            <div className="rounded-lg border p-3 space-y-1.5">
              <div className="flex items-center gap-2">
                <QuestionIcon className="size-4 text-muted-foreground" />
                <h3 className="font-medium text-sm">Test Content</h3>
              </div>
              <div className="text-sm text-muted-foreground pl-6">
                {questionCount} {questionCount === 1 ? "question" : "questions"}{" "}
                across {sectionCount}{" "}
                {sectionCount === 1 ? "section" : "sections"}
              </div>
            </div>

            {/* Schedule Summary */}
            <div className="rounded-lg border p-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="size-4 text-muted-foreground" />
                  <h3 className="font-medium text-sm">Schedule</h3>
                </div>
                <Link
                  to="/app/tests/$testId/settings"
                  params={{ testId }}
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                  onClick={() => setReviewOpen(false)}
                >
                  Edit
                  <CaretRightIcon className="size-3" />
                </Link>
              </div>
              {hasSchedule ? (
                <div className="space-y-1 text-sm pl-6">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <span>Starts:</span>
                    <span className="text-foreground">
                      {scheduledStart
                        ? format(scheduledStart, "MMM dd, yyyy 'at' h:mm a")
                        : "—"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <span>Ends:</span>
                    <span className="text-foreground">
                      {scheduledEnd
                        ? format(scheduledEnd, "MMM dd, yyyy 'at' h:mm a")
                        : "No end time"}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground pl-6">
                  No schedule configured
                </p>
              )}
            </div>

            {/* Access Summary */}
            <div className="rounded-lg border p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <ShieldIcon className="size-4 text-muted-foreground" />
                  <h3 className="font-medium text-sm">Access Control</h3>
                </div>
                <Link
                  to="/app/tests/$testId/access"
                  params={{ testId }}
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                  onClick={() => setReviewOpen(false)}
                >
                  Edit
                  <CaretRightIcon className="size-3" />
                </Link>
              </div>
              <div className="flex items-center gap-6 text-sm pl-6">
                <div className="flex items-center gap-1.5">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="capitalize">{accessType}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-muted-foreground">Password:</span>
                  <span>{hasPassword ? "Required" : "None"}</span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex flex-row justify-between">
            <Button variant="outline" onClick={() => setReviewOpen(false)}>
              Cancel
            </Button>

            <div className="flex flex-row gap-2 flex-1 justify-end">
              {hasValidSchedule ? (
                <Button
                  onClick={handlePublishWithExistingSchedule}
                  disabled={hasErrors || isPublishing}
                >
                  {isPublishing ? "Publishing..." : "Publish Test"}
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    onClick={handleStartWithSchedule}
                    disabled={hasErrors || isPublishing}
                    variant="secondary"
                  >
                    Schedule for Later
                  </Button>

                  <Button
                    onClick={handleStartTest}
                    disabled={hasErrors || isPublishing}
                    variant="default"
                  >
                    Start Now
                  </Button>
                </div>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* End Time Dialog */}
      <Dialog open={endTimeOpen} onOpenChange={setEndTimeOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>When should the test end?</DialogTitle>
            <DialogDescription>
              Test will start immediately. Choose when it should end.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <DateTimePicker
              label="End Date & Time"
              value={endTimeDate}
              onChange={(date) => {
                setEndTimeDate(date);
                setNoEndTime(false);
              }}
              minDate={new Date()}
              disabled={noEndTime}
            />

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or
                </span>
              </div>
            </div>

            <Button
              type="button"
              variant={noEndTime ? "default" : "outline"}
              className="w-full"
              onClick={() => {
                setNoEndTime(!noEndTime);
                if (!noEndTime) {
                  setEndTimeDate(undefined);
                }
              }}
            >
              <InfinityIcon className="size-4" />
              No end time (manual stop)
            </Button>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEndTimeOpen(false)}
              disabled={isPublishing}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePublishNow}
              disabled={(!noEndTime && !endTimeDate) || isPublishing}
            >
              {isPublishing ? "Starting..." : "Start Test"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Schedule Dialog */}
      <Dialog open={scheduleDialogOpen} onOpenChange={setScheduleDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Set Test Schedule</DialogTitle>
            <DialogDescription>
              Configure when the test should start and end
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-4">
            <DateTimeRangePicker
              label="Test Schedule"
              startValue={startDateTime}
              endValue={endDateTime}
              onStartChange={setStartDateTime}
              onEndChange={setEndDateTime}
              minDate={new Date()}
            />

            {scheduleValidationWarning && (
              <Alert variant="destructive">
                <WarningIcon className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-1">
                    <p className="font-medium">Schedule conflict detected</p>
                    <p className="text-sm">
                      Total section duration: <strong>{scheduleValidationWarning.totalSectionDuration} min</strong>
                    </p>
                    <p className="text-sm">
                      Test window: <strong>{scheduleValidationWarning.testWindowMinutes} min</strong>
                    </p>
                    <p className="text-sm mt-2">
                      Please extend the test schedule or reduce section durations in the Questions tab.
                    </p>
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setScheduleDialogOpen(false)}
              disabled={isPublishing}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePublishWithSchedule}
              disabled={!startDateTime || !endDateTime || isPublishing || !!scheduleValidationWarning}
            >
              {isPublishing ? "Publishing..." : "Publish with Schedule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
