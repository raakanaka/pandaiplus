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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { PlayCircleIcon } from "@phosphor-icons/react/dist/csr/PlayCircle";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import {Calendar as CalendarIcon} from "@phosphor-icons/react/dist/csr/Calendar";
import { format } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useNavigate } from "@tanstack/react-router";

type DialogStartNowProps = {
  testId: string;
  children: React.ReactNode;
};

export function DialogStartNow({ testId, children }: DialogStartNowProps) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [customDuration, setCustomDuration] = useState<string>("");
  const [isPublishing, setIsPublishing] = useState(false);

  const publishTest = useMutation(api.organizer.test.publishTest);

  // Fetch test data
  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  const sections = useQuery(api.organizer.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  // Calculate values
  const totalSectionDuration = sections?.reduce((sum, s) => sum + (s.duration || 0), 0) || 0;
  const useSectionDurations = test?.useSectionDurations || false;

  // Set default duration type based on mode
  const defaultDurationType = useSectionDurations ? "manual" : "60";
  const [durationType, setDurationType] = useState<string>(defaultDurationType);

  // Duration options in minutes
  const durationOptions = [
    { value: "10", label: "10 minutes", minutes: 10 },
    { value: "30", label: "30 minutes", minutes: 30 },
    { value: "60", label: "60 minutes", minutes: 60 },
    { value: "90", label: "90 minutes", minutes: 90 },
    { value: "120", label: "2 hours", minutes: 120 },
    { value: "custom", label: "Custom duration", minutes: 0 },
    { value: "manual", label: "Manual stop (no end time)", minutes: 0 },
  ];

  // Filter options based on mode and section duration
  const filteredOptions = durationOptions.filter((opt) => {
    // For schedule-based mode, manual stop is not allowed
    if (!useSectionDurations && opt.value === "manual") {
      return false;
    }

    // For section-based mode with durations set, filter by minimum duration
    if (useSectionDurations && totalSectionDuration > 0) {
      return opt.value === "manual" || opt.value === "custom" || opt.minutes >= totalSectionDuration;
    }

    return true;
  });

  const handlePublish = async () => {
    setIsPublishing(true);

    try {
      const now = Date.now();
      let scheduledEndAt: number | undefined = undefined;

      // For schedule-based mode, manual stop is not allowed
      if (!useSectionDurations && durationType === "manual") {
        toast.error("Schedule-based tests require an end time. Please select a duration.");
        setIsPublishing(false);
        return;
      }

      if (durationType === "custom") {
        const customMinutes = parseInt(customDuration);
        if (isNaN(customMinutes) || customMinutes <= 0) {
          toast.error("Please enter a valid duration");
          setIsPublishing(false);
          return;
        }

        // Validate against section duration if needed
        if (useSectionDurations && totalSectionDuration > 0 && customMinutes < totalSectionDuration) {
          toast.error(
            `Duration must be at least ${totalSectionDuration} minutes to accommodate all section durations`
          );
          setIsPublishing(false);
          return;
        }

        scheduledEndAt = now + customMinutes * 60 * 1000;
      } else if (durationType !== "manual") {
        const selectedMinutes = parseInt(durationType);
        scheduledEndAt = now + selectedMinutes * 60 * 1000;
      }

      // For schedule-based duration mode, we need to provide scheduledStartAt as well
      const publishArgs: any = {
        testId: testId as Id<"test">,
        startOption: "now",
      };

      // If we have an end time, add it
      if (scheduledEndAt !== undefined) {
        publishArgs.scheduledEndAt = scheduledEndAt;

        // For schedule-based mode (not section-based), also add scheduledStartAt
        if (!useSectionDurations) {
          publishArgs.scheduledStartAt = now;
        }
      }

      await publishTest(publishArgs);

      toast.success("Test published successfully!");
      setOpen(false);
      navigate({ to: "/app/tests/$testId/monitor", params: { testId } });
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to publish test");
      toast.error(errorMessage);
      console.error("Error publishing test:", error);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PlayCircleIcon className="h-5 w-5" />
            Start Test Now
          </DialogTitle>
          <DialogDescription>
            Choose when the test should automatically end, or select manual stop to end it yourself.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Section duration warning */}
          {useSectionDurations && totalSectionDuration > 0 && (
            <Alert>
              <WarningCircleIcon className="h-4 w-4" />
              <AlertDescription className="text-sm">
                Total section duration: <strong>{totalSectionDuration} minutes</strong>.
                Choose a duration equal to or greater than this.
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-3">
            <Label>Test Duration</Label>
            <RadioGroup value={durationType} onValueChange={setDurationType}>
              {filteredOptions.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={option.value} id={`duration-${option.value}`} />
                  <Label
                    htmlFor={`duration-${option.value}`}
                    className="font-normal cursor-pointer flex-1"
                  >
                    {option.label}
                    {useSectionDurations && totalSectionDuration > 0 && option.minutes > 0 && option.minutes < totalSectionDuration && (
                      <span className="text-xs text-muted-foreground ml-2">
                        (too short)
                      </span>
                    )}
                  </Label>
                </div>
              ))}
            </RadioGroup>

            {/* Custom duration input */}
            {durationType === "custom" && (
              <div className="ml-6 space-y-2">
                <Label htmlFor="custom-duration" className="text-sm text-muted-foreground">
                  Duration in minutes
                </Label>
                <Input
                  id="custom-duration"
                  type="number"
                  placeholder={useSectionDurations && totalSectionDuration > 0 ? `Min: ${totalSectionDuration}` : "e.g., 45"}
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                  min={useSectionDurations && totalSectionDuration > 0 ? totalSectionDuration : 1}
                />
              </div>
            )}
          </div>

          {/* Test Schedule Info */}
          <div className="rounded-lg border bg-muted/50 p-4 space-y-3">
            <p className="text-sm font-medium">Test Schedule</p>

            <div className="space-y-2">
              {/* Start Time */}
              <div className="flex items-start gap-2">
                <CalendarIcon className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Starts</p>
                  <p className="text-sm font-medium">Now ({format(new Date(), "MMM d, yyyy 'at' h:mm a")})</p>
                </div>
              </div>

              {/* End Time */}
              <div className="flex items-start gap-2">
                <ClockIcon className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Ends</p>
                  {durationType === "manual" ? (
                    <p className="text-sm font-medium">Manual stop (no automatic end)</p>
                  ) : (
                    <>
                      {(() => {
                        const durationMinutes = durationType === "custom"
                          ? parseInt(customDuration) || 0
                          : parseInt(durationType);
                        const endTime = new Date(Date.now() + durationMinutes * 60 * 1000);
                        return (
                          <>
                            <p className="text-sm font-medium">
                              {format(endTime, "MMM d, yyyy 'at' h:mm a")}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Duration: {durationMinutes} minute{durationMinutes !== 1 ? "s" : ""}
                            </p>
                          </>
                        );
                      })()}
                    </>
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
          <Button
            onClick={handlePublish}
            disabled={isPublishing || (durationType === "custom" && !customDuration)}
          >
            {isPublishing ? "Publishing..." : "Start Test"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
