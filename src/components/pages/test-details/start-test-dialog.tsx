import { useState } from "react";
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
import {
  Play,
  Calendar,
  Clock,
  Shield,
  Lock,
  AlertCircle,
  AlertTriangle,
  ChevronRight,
  FileQuestion,
  Infinity,
} from "lucide-react";
import { format } from "date-fns";
import { Link, useParams } from "@tanstack/react-router";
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
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [noEndTime, setNoEndTime] = useState(false);
  const [startDateTime, setStartDateTime] = useState<Date | undefined>(undefined);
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
  const questionCount = sections?.reduce((sum, section) => sum + (section.numOfQuestions || 0), 0) || 0;
  const hasQuestions = questionCount > 0;
  const sectionCount = sections?.length || 0;

  const hasSchedule = !!(accessSettings?.scheduledStartAt && accessSettings?.scheduledEndAt);
  const scheduledStart = accessSettings?.scheduledStartAt ? new Date(accessSettings.scheduledStartAt) : undefined;
  const scheduledEnd = accessSettings?.scheduledEndAt ? new Date(accessSettings.scheduledEndAt) : undefined;

  const accessType = test?.access || "public";
  const hasPassword = !!accessSettings?.password;

  const isAlreadyPublished = !!test?.heldAt;

  // Mutations
  const publishTest = useMutation(api.organizer.test.publishTest);

  // Calculate warnings
  const now = new Date();
  const scheduleInPast = scheduledStart ? scheduledStart < now : false;
  const hasValidSchedule = hasSchedule && !scheduleInPast;

  const errors = [];
  const warnings = [];

  if (!hasQuestions) {
    errors.push("No questions added yet. Add questions before publishing the test.");
  }

  if (scheduleInPast) {
    warnings.push("Your scheduled start time is in the past. Update the schedule or start now.");
  }

  if (isAlreadyPublished) {
    warnings.push("This test is already published. Starting again will override current settings.");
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
    if (!noEndTime && !selectedDuration) {
      toast.error("Please select a duration or choose no end time");
      return;
    }

    const now = Date.now();
    const endTime = noEndTime ? undefined : now + (selectedDuration! * 60 * 1000);

    setIsPublishing(true);
    try {
      await publishTest({
        testId: testId as Id<"test">,
        startOption: "now",
        scheduledEndAt: endTime,
      });
      toast.success("Test started successfully!");
      setEndTimeOpen(false);
      setSelectedDuration(null);
      setNoEndTime(false);
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to start test");
      toast.error(errorMessage);
      console.error("Error starting test:", error);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDurationPreset = (minutes: number) => {
    if (!startDateTime) {
      toast.error("Please select a start date first");
      return;
    }
    const newEndTime = new Date(startDateTime);
    newEndTime.setMinutes(newEndTime.getMinutes() + minutes);
    setEndDateTime(newEndTime);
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
        <Button>
          <Play className="size-4" />
          Start Test
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Review & Publish Test</DialogTitle>
          <DialogDescription>
            Review your test configuration before making it available
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Errors */}
          {errors.map((error, index) => (
            <Alert key={index} variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ))}

          {/* Warnings */}
          {warnings.map((warning, index) => (
            <Alert key={index}>
              <AlertTriangle className="size-4" />
              <AlertDescription>{warning}</AlertDescription>
            </Alert>
          ))}

          {/* Test Summary */}
          <div className="rounded-lg border p-4 space-y-3">
            <div className="flex items-center gap-2">
              <FileQuestion className="size-5 text-muted-foreground" />
              <h3 className="font-medium">Test Content</h3>
            </div>
            <div className="text-sm text-muted-foreground">
              {questionCount} {questionCount === 1 ? "question" : "questions"} across {sectionCount} {sectionCount === 1 ? "section" : "sections"}
            </div>
          </div>

          {/* Schedule Summary */}
          <div className="rounded-lg border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="size-5 text-muted-foreground" />
                <h3 className="font-medium">Schedule</h3>
              </div>
              <Link
                to="/app/tests/$testId/settings"
                params={{ testId }}
                className="text-sm text-primary hover:underline flex items-center gap-1"
                onClick={() => setReviewOpen(false)}
              >
                Edit
                <ChevronRight className="size-3" />
              </Link>
            </div>
            {hasSchedule ? (
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="size-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Starts:</span>
                  <span>{scheduledStart ? format(scheduledStart, "MMM dd, yyyy 'at' h:mm a") : "—"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="size-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Ends:</span>
                  <span>{scheduledEnd ? format(scheduledEnd, "MMM dd, yyyy 'at' h:mm a") : "No end time"}</span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No schedule configured</p>
            )}
          </div>

          {/* Access Summary */}
          <div className="rounded-lg border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="size-5 text-muted-foreground" />
                <h3 className="font-medium">Access Control</h3>
              </div>
              <Link
                to="/app/tests/$testId/access"
                params={{ testId }}
                className="text-sm text-primary hover:underline flex items-center gap-1"
                onClick={() => setReviewOpen(false)}
              >
                Edit
                <ChevronRight className="size-3" />
              </Link>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Type:</span>
                <span className="capitalize">{accessType}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Password:</span>
                <div className="flex items-center gap-1">
                  {hasPassword && <Lock className="size-3" />}
                  <span>{hasPassword ? "Required" : "None"}</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setReviewOpen(false)}>
            Cancel
          </Button>

          {hasValidSchedule ? (
            <Button onClick={handlePublishWithExistingSchedule} disabled={hasErrors || isPublishing}>
              <Play className="size-4" />
              {isPublishing ? "Publishing..." : "Publish Test"}
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button onClick={handleStartTest} disabled={hasErrors || isPublishing}>
                <Play className="size-4" />
                Start Now
              </Button>
              <Button onClick={handleStartWithSchedule} disabled={hasErrors || isPublishing} variant="outline">
                <Calendar className="size-4" />
                Schedule for Later
              </Button>
            </div>
          )}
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
          <div className="space-y-2">
            <label className="text-sm font-medium">Quick Duration</label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={selectedDuration === 30 && !noEndTime ? "default" : "outline"}
                onClick={() => {
                  setSelectedDuration(30);
                  setNoEndTime(false);
                }}
              >
                30 minutes
              </Button>
              <Button
                type="button"
                variant={selectedDuration === 60 && !noEndTime ? "default" : "outline"}
                onClick={() => {
                  setSelectedDuration(60);
                  setNoEndTime(false);
                }}
              >
                1 hour
              </Button>
              <Button
                type="button"
                variant={selectedDuration === 90 && !noEndTime ? "default" : "outline"}
                onClick={() => {
                  setSelectedDuration(90);
                  setNoEndTime(false);
                }}
              >
                1.5 hours
              </Button>
              <Button
                type="button"
                variant={selectedDuration === 120 && !noEndTime ? "default" : "outline"}
                onClick={() => {
                  setSelectedDuration(120);
                  setNoEndTime(false);
                }}
              >
                2 hours
              </Button>
              <Button
                type="button"
                variant={selectedDuration === 180 && !noEndTime ? "default" : "outline"}
                onClick={() => {
                  setSelectedDuration(180);
                  setNoEndTime(false);
                }}
              >
                3 hours
              </Button>
              <Button
                type="button"
                variant={selectedDuration === 240 && !noEndTime ? "default" : "outline"}
                onClick={() => {
                  setSelectedDuration(240);
                  setNoEndTime(false);
                }}
              >
                4 hours
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <Button
            type="button"
            variant={noEndTime ? "default" : "outline"}
            className="w-full"
            onClick={() => {
              setNoEndTime(true);
              setSelectedDuration(null);
            }}
          >
            <Infinity className="size-4" />
            No end time (manual stop)
          </Button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setEndTimeOpen(false)} disabled={isPublishing}>
            Cancel
          </Button>
          <Button
            onClick={handlePublishNow}
            disabled={(!noEndTime && !selectedDuration) || isPublishing}
          >
            <Play className="size-4" />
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

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DateTimePicker
              label="Start Date & Time"
              value={startDateTime}
              onChange={setStartDateTime}
              minDate={new Date()}
            />
            <DateTimePicker
              label="End Date & Time"
              value={endDateTime}
              onChange={setEndDateTime}
              minDate={startDateTime || new Date()}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Quick Duration</label>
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
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setScheduleDialogOpen(false)} disabled={isPublishing}>
            Cancel
          </Button>
          <Button
            onClick={handlePublishWithSchedule}
            disabled={!startDateTime || !endDateTime || isPublishing}
          >
            <Play className="size-4" />
            {isPublishing ? "Publishing..." : "Publish with Schedule"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </>
  );
}
