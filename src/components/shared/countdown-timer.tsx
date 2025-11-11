import { useEffect, useState, useRef } from "react";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface CountdownTimerProps {
  startedAt: number;
  durationMinutes: number;
  onTimeExpired: () => void;
  className?: string;
}

export function CountdownTimer({
  startedAt,
  durationMinutes,
  onTimeExpired,
  className,
}: CountdownTimerProps) {
  const [remainingMs, setRemainingMs] = useState(0);

  // Use refs to track warnings to avoid triggering effect re-runs
  const hasWarned5MinRef = useRef(false);
  const hasWarned1MinRef = useRef(false);
  const hasWarned10SecRef = useRef(false);
  const hasExpiredRef = useRef(false);

  // Track previous timer parameters to detect changes
  const prevTimerParamsRef = useRef({ startedAt, durationMinutes });

  useEffect(() => {
    // Check if timer parameters changed
    const timerParamsChanged =
      prevTimerParamsRef.current.startedAt !== startedAt ||
      prevTimerParamsRef.current.durationMinutes !== durationMinutes;

    if (timerParamsChanged) {
      // Reset warning flags only when timer parameters change
      prevTimerParamsRef.current = { startedAt, durationMinutes };
      hasWarned5MinRef.current = false;
      hasWarned1MinRef.current = false;
      hasWarned10SecRef.current = false;
      hasExpiredRef.current = false;
    }

    const updateTimer = () => {
      const now = Date.now();
      const endTime = startedAt + durationMinutes * 60 * 1000;
      const remaining = endTime - now;

      setRemainingMs(remaining);

      // Time expired
      if (remaining <= 0 && !hasExpiredRef.current) {
        hasExpiredRef.current = true;
        toast.error("Time's up! Submitting your test...", {
          duration: 5000,
        });
        onTimeExpired();
        return;
      }

      // Warning at 10 seconds
      if (remaining <= 10 * 1000 && !hasWarned10SecRef.current && remaining > 0) {
        hasWarned10SecRef.current = true;
        toast.warning("10 seconds remaining!", {
          duration: 3000,
        });
      }

      // Warning at 1 minute
      if (remaining <= 60 * 1000 && !hasWarned1MinRef.current && remaining > 10 * 1000) {
        hasWarned1MinRef.current = true;
        toast.warning("1 minute remaining!", {
          duration: 4000,
        });
      }

      // Warning at 5 minutes
      if (remaining <= 5 * 60 * 1000 && !hasWarned5MinRef.current && remaining > 60 * 1000) {
        hasWarned5MinRef.current = true;
        toast.warning("5 minutes remaining!", {
          duration: 4000,
        });
      }
    };

    // Initialize warning flags based on current remaining time
    // This prevents showing warnings for time thresholds we've already passed
    if (timerParamsChanged) {
      const now = Date.now();
      const endTime = startedAt + durationMinutes * 60 * 1000;
      const remaining = endTime - now;

      // Mark warnings as already shown if we've passed those thresholds
      if (remaining < 5 * 60 * 1000) {
        hasWarned5MinRef.current = true;
      }
      if (remaining < 60 * 1000) {
        hasWarned1MinRef.current = true;
      }
      if (remaining < 10 * 1000) {
        hasWarned10SecRef.current = true;
      }
    }

    // Update immediately
    updateTimer();

    // Update every second
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [startedAt, durationMinutes, onTimeExpired]);

  // Format time as HH:MM:SS or MM:SS
  const formatTime = (ms: number) => {
    if (ms <= 0) return "00:00";

    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    }

    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  // Determine urgency level
  const isUrgent = remainingMs <= 60 * 1000; // Last minute
  const isCritical = remainingMs <= 10 * 1000; // Last 10 seconds
  const isWarning = remainingMs <= 5 * 60 * 1000; // Last 5 minutes

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-md transition-colors",
        isCritical && "bg-destructive/20 text-destructive animate-pulse",
        isUrgent && !isCritical && "bg-orange-500/20 text-orange-600",
        isWarning && !isUrgent && "bg-yellow-500/20 text-yellow-600",
        !isWarning && "bg-muted text-muted-foreground",
        className
      )}
    >
      {isWarning ? (
        <WarningIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      ) : (
        <ClockIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      )}
      <span className="font-mono text-xs sm:text-sm font-medium">
        {formatTime(remainingMs)}
      </span>
    </div>
  );
}
