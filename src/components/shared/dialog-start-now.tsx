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
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { PlayCircleIcon } from "@phosphor-icons/react/dist/csr/PlayCircle";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { TimerIcon } from "@phosphor-icons/react/dist/csr/Timer";
import { InfinityIcon } from "@phosphor-icons/react/dist/csr/Infinity";
import { PencilSimpleIcon } from "@phosphor-icons/react/dist/csr/PencilSimple";
import { cn } from "@/lib/utils";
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
  const totalSectionDuration =
    sections?.reduce((sum, s) => sum + (s.duration || 0), 0) || 0;
  const useSectionDurations = test?.useSectionDurations || false;

  // Default to 60 minutes for safety - user can choose manual stop if they prefer
  const [durationType, setDurationType] = useState<string>("60");

  // Duration options in minutes
  const durationOptions = [
    {
      value: "10",
      label: "10 min",
      minutes: 10,
      icon: TimerIcon,
      isSpecial: false,
    },
    {
      value: "30",
      label: "30 min",
      minutes: 30,
      icon: TimerIcon,
      isSpecial: false,
    },
    {
      value: "60",
      label: "1 hour",
      minutes: 60,
      icon: TimerIcon,
      isSpecial: false,
    },
    {
      value: "90",
      label: "1.5 hours",
      minutes: 90,
      icon: TimerIcon,
      isSpecial: false,
    },
    {
      value: "120",
      label: "2 hours",
      minutes: 120,
      icon: TimerIcon,
      isSpecial: false,
    },
    {
      value: "240",
      label: "4 hours",
      minutes: 240,
      icon: TimerIcon,
      isSpecial: false,
    },
    {
      value: "custom",
      label: "Custom duration",
      minutes: 0,
      icon: PencilSimpleIcon,
      isSpecial: true,
    },
    {
      value: "manual",
      label: "Manual stop",
      minutes: 0,
      icon: InfinityIcon,
      isSpecial: true,
    },
  ];

  // Filter options based on section duration constraints only
  const filteredOptions = durationOptions.filter((opt) => {
    // If sections have durations set, filter out options that are too short
    // Manual stop and custom are always allowed
    if (totalSectionDuration > 0) {
      return (
        opt.value === "manual" ||
        opt.value === "custom" ||
        opt.minutes >= totalSectionDuration
      );
    }

    return true;
  });

  const handlePublish = async () => {
    setIsPublishing(true);

    try {
      const now = Date.now();
      let scheduledEndAt: number | undefined = undefined;

      if (durationType === "custom") {
        const customMinutes = parseInt(customDuration);
        if (isNaN(customMinutes) || customMinutes <= 0) {
          toast.error("Please enter a valid duration");
          setIsPublishing(false);
          return;
        }

        // Validate against section duration if needed
        if (
          useSectionDurations &&
          totalSectionDuration > 0 &&
          customMinutes < totalSectionDuration
        ) {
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
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PlayCircleIcon className="h-5 w-5" />
            Start Test Now
          </DialogTitle>
          <DialogDescription>
            Choose when the test should automatically end, or select manual stop
            to end it yourself.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Section duration warning */}
          {useSectionDurations && totalSectionDuration > 0 && (
            <Alert>
              <WarningCircleIcon className="h-4 w-4" />
              <AlertDescription className="text-sm">
                Total section duration:
                <strong>{totalSectionDuration} minutes.</strong> Choose a
                duration equal to or greater than this.
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-3">
            <Label className="text-sm font-medium">Test Duration</Label>
            <div className="grid grid-cols-3 gap-2">
              {filteredOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = durationType === option.value;
                const isTooShort =
                  useSectionDurations &&
                  totalSectionDuration > 0 &&
                  option.minutes > 0 &&
                  option.minutes < totalSectionDuration;
                const isSpecial = option.isSpecial;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDurationType(option.value)}
                    disabled={isTooShort}
                    className={cn(
                      "relative flex items-center rounded-md border-2 text-left transition-all",
                      "hover:bg-accent/50",
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card",
                      isTooShort && "opacity-50 cursor-not-allowed",
                      // Special options (custom, manual) span full width and have more padding
                      isSpecial ? "col-span-3 gap-2.5 p-2" : "gap-2 p-2"
                    )}
                  >
                    {/* Radio indicator */}
                    <div
                      className={cn(
                        "flex shrink-0 items-center justify-center rounded-full border-2",
                        isSelected
                          ? "border-primary"
                          : "border-muted-foreground/50",
                        isSpecial ? "h-4 w-4" : "h-3.5 w-3.5"
                      )}
                    >
                      {isSelected && (
                        <div
                          className={cn(
                            "rounded-full bg-primary",
                            isSpecial ? "h-2 w-2" : "h-1.5 w-1.5"
                          )}
                        />
                      )}
                    </div>

                    {/* Icon - only show for special options */}
                    {isSpecial && (
                      <div
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                          isSelected
                            ? "bg-primary/10 text-primary"
                            : "bg-muted/50 text-muted-foreground"
                        )}
                      >
                        <Icon
                          className="h-3.5 w-3.5"
                          weight={isSelected ? "fill" : "regular"}
                        />
                      </div>
                    )}

                    {/* Label and description */}
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          "font-medium leading-tight",
                          isSpecial ? "text-sm" : "text-[13px]",
                          isSelected && "text-primary"
                        )}
                      >
                        {option.label}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom duration input */}
            {durationType === "custom" && (
              <div className="space-y-2">
                <Label
                  htmlFor="custom-duration"
                  className="text-sm font-medium"
                >
                  Enter duration in minutes
                </Label>
                <Input
                  id="custom-duration"
                  type="number"
                  placeholder={
                    useSectionDurations && totalSectionDuration > 0
                      ? `Minimum ${totalSectionDuration} minutes`
                      : "e.g., 45"
                  }
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                  min={
                    useSectionDurations && totalSectionDuration > 0
                      ? totalSectionDuration
                      : 1
                  }
                  className="w-full"
                  autoFocus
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
                  <p className="text-sm font-medium">
                    Now ({format(new Date(), "MMM d, yyyy 'at' h:mm a")})
                  </p>
                </div>
              </div>

              {/* End Time */}
              <div className="flex items-start gap-2">
                <ClockIcon className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Ends</p>
                  {durationType === "manual" ? (
                    <p className="text-sm font-medium">
                      Manual stop (no automatic end)
                    </p>
                  ) : (
                    <>
                      {(() => {
                        const durationMinutes =
                          durationType === "custom"
                            ? parseInt(customDuration) || 0
                            : parseInt(durationType);
                        const endTime = new Date(
                          Date.now() + durationMinutes * 60 * 1000
                        );
                        return (
                          <>
                            <p className="text-sm font-medium">
                              {format(endTime, "MMM d, yyyy 'at' h:mm a")}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Duration: {durationMinutes} minute
                              {durationMinutes !== 1 ? "s" : ""}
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
            disabled={
              isPublishing || (durationType === "custom" && !customDuration)
            }
          >
            {isPublishing ? "Publishing..." : "Start Test"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
