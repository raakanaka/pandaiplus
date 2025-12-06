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
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { PlayCircleIcon } from "@phosphor-icons/react/dist/csr/PlayCircle";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useNavigate } from "@tanstack/react-router";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

type DialogStartNowProps = {
  testId: string;
  children: React.ReactNode;
};

export function DialogStartNow({ testId, children }: DialogStartNowProps) {
  const navigate = useNavigate();
  const { handleError } = useConvexErrorHandler();
  const [open, setOpen] = useState(false);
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

  // Duration state - null means manual stop
  const [duration, setDuration] = useState<number | null>(60);
  const [customInput, setCustomInput] = useState<string>("");
  const [isCustom, setIsCustom] = useState(false);

  // Quick duration options in minutes
  const quickOptions = [
    { value: 30, label: "30 min" },
    { value: 60, label: "1 hour" },
    { value: 120, label: "2 hours" },
  ].filter((opt) => !totalSectionDuration || opt.value >= totalSectionDuration);

  const handleSelectDuration = (value: number | null) => {
    setDuration(value);
    setIsCustom(false);
    setCustomInput("");
  };

  const handleCustomChange = (value: string) => {
    setCustomInput(value);
    const num = parseInt(value);
    if (!isNaN(num) && num > 0) {
      setDuration(num);
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);

    try {
      const now = Date.now();
      let scheduledEndAt: number | undefined = undefined;

      if (isCustom) {
        const customMinutes = parseInt(customInput);
        if (isNaN(customMinutes) || customMinutes <= 0) {
          toast.error("Please enter a valid duration");
          setIsPublishing(false);
          return;
        }

        if (
          useSectionDurations &&
          totalSectionDuration > 0 &&
          customMinutes < totalSectionDuration
        ) {
          toast.error(
            `Duration must be at least ${totalSectionDuration} minutes`
          );
          setIsPublishing(false);
          return;
        }

        scheduledEndAt = now + customMinutes * 60 * 1000;
      } else if (duration !== null) {
        scheduledEndAt = now + duration * 60 * 1000;
      }

      const publishArgs: Parameters<typeof publishTest>[0] = {
        testId: testId as Id<"test">,
        startOption: "now",
      };

      if (scheduledEndAt !== undefined) {
        publishArgs.scheduledEndAt = scheduledEndAt;
        if (!useSectionDurations) {
          publishArgs.scheduledStartAt = now;
        }
      }

      await publishTest(publishArgs);

      toast.success("Test started!");
      setOpen(false);
      navigate({ to: "/app/tests/$testId/monitor", params: { testId } });
    } catch (error) {
      handleError(error);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PlayCircleIcon className="size-5" />
            Start Test Now
          </DialogTitle>
          <DialogDescription>
            How long should the test run?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Section duration warning */}
          {useSectionDurations && totalSectionDuration > 0 && (
            <Alert>
              <WarningCircleIcon className="size-4" />
              <AlertDescription className="text-sm">
                Minimum {totalSectionDuration} min required for section durations.
              </AlertDescription>
            </Alert>
          )}

          {/* Quick duration options */}
          <div className="flex gap-2">
            {quickOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelectDuration(opt.value)}
                className={cn(
                  "flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors",
                  duration === opt.value && !isCustom
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted hover:bg-muted/80"
                )}
              >
                {opt.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setIsCustom(true)}
              className={cn(
                "flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors",
                isCustom
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted hover:bg-muted/80"
              )}
            >
              Custom
            </button>
          </div>

          {/* Custom duration input - only shown when Custom is selected */}
          {isCustom && (
            <div className="flex items-center gap-3">
              <Input
                type="number"
                placeholder="Enter duration"
                value={customInput}
                onChange={(e) => handleCustomChange(e.target.value)}
                autoFocus
                min={totalSectionDuration || 1}
                className="flex-1 text-center"
              />
              <span className="text-sm text-muted-foreground shrink-0">minutes</span>
            </div>
          )}

          {/* Manual stop option */}
          <button
            type="button"
            onClick={() => handleSelectDuration(null)}
            className={cn(
              "w-full py-2.5 px-3 rounded-lg text-sm text-left transition-colors",
              duration === null && !isCustom
                ? "bg-muted ring-1 ring-primary"
                : "bg-muted/50 hover:bg-muted"
            )}
          >
            <span className="font-medium">No time limit</span>
            <span className="text-muted-foreground ml-1">— end manually</span>
          </button>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" disabled={isPublishing}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            onClick={handlePublish}
            disabled={isPublishing || (isCustom && !customInput)}
          >
            {isPublishing ? "Starting..." : "Start Test"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
