import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarBlankIcon } from "@phosphor-icons/react/dist/csr/CalendarBlank";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { useState, useEffect, useRef } from "react";
import type { DateRange } from "react-day-picker";

// Time picker component with smart input behavior
type TimePickerProps = {
  value: Date | undefined;
  onChange: (date: Date) => void;
  disabled?: boolean;
  label: string;
};

type TimeSegment = "hour" | "minute" | "period";

function TimePicker({ value, onChange, disabled, label }: TimePickerProps) {
  const [activeSegment, setActiveSegment] = useState<TimeSegment | null>(null);
  const [pendingDigit, setPendingDigit] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const hours = value ? value.getHours() : 0;
  const minutes = value ? value.getMinutes() : 0;
  const isPM = hours >= 12;
  const displayHour = hours % 12 || 12;

  const updateTime = (newHour: number, newMinute: number, newIsPM: boolean) => {
    if (!value) return;
    const newDate = new Date(value);
    const hour24 = newIsPM ? (newHour === 12 ? 12 : newHour + 12) : (newHour === 12 ? 0 : newHour);
    newDate.setHours(hour24);
    newDate.setMinutes(newMinute);
    newDate.setSeconds(0);
    newDate.setMilliseconds(0);
    onChange(newDate);
  };

  const handleKeyDown = (e: React.KeyboardEvent, segment: TimeSegment) => {
    if (disabled || !value) return;

    const key = e.key;

    // Handle arrow keys for period
    if (segment === "period" && (key === "ArrowUp" || key === "ArrowDown")) {
      e.preventDefault();
      updateTime(displayHour, minutes, !isPM);
      return;
    }

    // Handle Tab navigation
    if (key === "Tab") {
      setPendingDigit(null);
      return;
    }

    // Handle Backspace
    if (key === "Backspace") {
      e.preventDefault();
      setPendingDigit(null);
      if (segment === "hour") {
        updateTime(12, minutes, isPM);
      } else if (segment === "minute") {
        updateTime(displayHour, 0, isPM);
      }
      return;
    }

    // Handle arrow keys for hour/minute
    if (key === "ArrowUp" || key === "ArrowDown") {
      e.preventDefault();
      const delta = key === "ArrowUp" ? 1 : -1;
      if (segment === "hour") {
        let newHour = displayHour + delta;
        if (newHour > 12) newHour = 1;
        if (newHour < 1) newHour = 12;
        updateTime(newHour, minutes, isPM);
      } else if (segment === "minute") {
        let newMinute = minutes + delta;
        if (newMinute > 59) newMinute = 0;
        if (newMinute < 0) newMinute = 59;
        updateTime(displayHour, newMinute, isPM);
      }
      return;
    }

    // Handle numeric input
    if (/^[0-9]$/.test(key)) {
      e.preventDefault();
      const digit = parseInt(key, 10);

      if (segment === "hour") {
        if (pendingDigit === null) {
          // First digit
          if (digit >= 2) {
            // 2-9: becomes 02-09, move to minute
            updateTime(digit, minutes, isPM);
            setPendingDigit(null);
            focusSegment("minute");
          } else {
            // 0 or 1: wait for second digit
            setPendingDigit(key);
          }
        } else {
          // Second digit
          const combined = parseInt(pendingDigit + key, 10);
          const finalHour = Math.min(Math.max(combined, 1), 12);
          updateTime(finalHour, minutes, isPM);
          setPendingDigit(null);
          focusSegment("minute");
        }
      } else if (segment === "minute") {
        if (pendingDigit === null) {
          // First digit
          if (digit >= 6) {
            // 6-9: becomes 06-09, move to period
            updateTime(displayHour, digit, isPM);
            setPendingDigit(null);
            focusSegment("period");
          } else {
            // 0-5: wait for second digit
            setPendingDigit(key);
          }
        } else {
          // Second digit
          const combined = parseInt(pendingDigit + key, 10);
          const finalMinute = Math.min(combined, 59);
          updateTime(displayHour, finalMinute, isPM);
          setPendingDigit(null);
          focusSegment("period");
        }
      }
      return;
    }

    // Handle A/P keys for period
    if (segment === "period") {
      if (key.toLowerCase() === "a") {
        e.preventDefault();
        updateTime(displayHour, minutes, false);
      } else if (key.toLowerCase() === "p") {
        e.preventDefault();
        updateTime(displayHour, minutes, true);
      }
    }
  };

  const focusSegment = (segment: TimeSegment) => {
    setTimeout(() => {
      const el = containerRef.current?.querySelector(`[data-segment="${segment}"]`) as HTMLElement;
      el?.focus();
    }, 0);
  };

  const handleFocus = (segment: TimeSegment) => {
    setActiveSegment(segment);
    setPendingDigit(null);
  };

  const handleBlur = () => {
    setActiveSegment(null);
    setPendingDigit(null);
  };

  const getDisplayValue = (segment: TimeSegment) => {
    if (!value) return "--";
    if (segment === "hour") {
      if (activeSegment === "hour" && pendingDigit !== null) {
        return pendingDigit + "_";
      }
      return displayHour.toString().padStart(2, "0");
    }
    if (segment === "minute") {
      if (activeSegment === "minute" && pendingDigit !== null) {
        return pendingDigit + "_";
      }
      return minutes.toString().padStart(2, "0");
    }
    return isPM ? "PM" : "AM";
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <ClockIcon className="size-3.5 text-muted-foreground" />
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
      </div>
      <div
        ref={containerRef}
        className={cn(
          "flex items-center h-9 rounded-md border border-input bg-background px-2 text-sm font-medium",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <button
          type="button"
          data-segment="hour"
          onClick={() => handleFocus("hour")}
          onFocus={() => handleFocus("hour")}
          onBlur={handleBlur}
          onKeyDown={(e) => handleKeyDown(e, "hour")}
          disabled={disabled}
          className={cn(
            "px-1.5 py-0.5 rounded outline-none transition-colors",
            activeSegment === "hour" ? "bg-secondary" : "hover:text-foreground/80"
          )}
        >
          {getDisplayValue("hour")}
        </button>
        <span className="text-muted-foreground">:</span>
        <button
          type="button"
          data-segment="minute"
          onClick={() => handleFocus("minute")}
          onFocus={() => handleFocus("minute")}
          onBlur={handleBlur}
          onKeyDown={(e) => handleKeyDown(e, "minute")}
          disabled={disabled}
          className={cn(
            "px-1.5 py-0.5 rounded outline-none transition-colors",
            activeSegment === "minute" ? "bg-secondary" : "hover:text-foreground/80"
          )}
        >
          {getDisplayValue("minute")}
        </button>
        <button
          type="button"
          data-segment="period"
          onClick={() => handleFocus("period")}
          onFocus={() => handleFocus("period")}
          onBlur={handleBlur}
          onKeyDown={(e) => handleKeyDown(e, "period")}
          disabled={disabled}
          className={cn(
            "ml-1 px-1.5 py-0.5 rounded outline-none transition-colors",
            activeSegment === "period" ? "bg-secondary" : "hover:text-foreground/80"
          )}
        >
          {getDisplayValue("period")}
        </button>
      </div>
    </div>
  );
}

type DateTimeRangePickerProps = {
  startValue: Date | undefined;
  endValue: Date | undefined;
  onStartChange: (date: Date | undefined) => void;
  onEndChange: (date: Date | undefined) => void;
  className?: string;
  minDate?: Date;
  disabled?: boolean;
  label?: string;
};

export function DateTimeRangePicker({
  startValue,
  endValue,
  onStartChange,
  onEndChange,
  className,
  minDate,
  disabled = false,
  label,
}: DateTimeRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Internal state - only committed when popover closes
  const [internalStart, setInternalStart] = useState<Date | undefined>(startValue);
  const [internalEnd, setInternalEnd] = useState<Date | undefined>(endValue);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Sync internal state when popover opens
  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      // Opening - sync internal state from props
      setInternalStart(startValue);
      setInternalEnd(endValue);
    } else {
      // Closing - commit internal state to parent
      onStartChange(internalStart);
      onEndChange(internalEnd);
    }
    setOpen(isOpen);
  };

  const dateRange: DateRange | undefined =
    internalStart || internalEnd
      ? {
          from: internalStart,
          to: internalEnd,
        }
      : undefined;

  function handleDateRangeSelect(range: DateRange | undefined) {
    if (!range) {
      setInternalStart(undefined);
      setInternalEnd(undefined);
      return;
    }

    if (range.from) {
      const newStartDate = new Date(range.from);
      if (internalStart) {
        newStartDate.setHours(internalStart.getHours());
        newStartDate.setMinutes(internalStart.getMinutes());
      } else {
        const tenMinutesFromNow = new Date(Date.now() + 10 * 60 * 1000);
        newStartDate.setHours(tenMinutesFromNow.getHours());
        newStartDate.setMinutes(tenMinutesFromNow.getMinutes());
      }
      setInternalStart(newStartDate);
    } else {
      setInternalStart(undefined);
    }

    if (range.to) {
      const newEndDate = new Date(range.to);
      if (internalEnd) {
        newEndDate.setHours(internalEnd.getHours());
        newEndDate.setMinutes(internalEnd.getMinutes());
      } else {
        let baseTime: Date;
        if (internalStart) {
          baseTime = new Date(internalStart);
        } else if (range.from) {
          const tenMinutesFromNow = new Date(Date.now() + 10 * 60 * 1000);
          baseTime = new Date(range.from);
          baseTime.setHours(tenMinutesFromNow.getHours());
          baseTime.setMinutes(tenMinutesFromNow.getMinutes());
        } else {
          baseTime = new Date(Date.now() + 10 * 60 * 1000);
        }

        const oneHourLater = new Date(baseTime.getTime() + 60 * 60 * 1000);
        newEndDate.setHours(oneHourLater.getHours());
        newEndDate.setMinutes(oneHourLater.getMinutes());
      }
      setInternalEnd(newEndDate);
    } else {
      setInternalEnd(undefined);
    }
  }

  function formatTime(date: Date) {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, "0");
    return `${displayHours}:${displayMinutes} ${ampm}`;
  }

  const hasSelection = startValue || endValue;

  return (
    <div className={cn("space-y-2", className)}>
      {label && <p className="text-sm font-medium">{label}</p>}
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal h-auto py-2.5 px-3",
              !hasSelection && "text-muted-foreground",
            )}
            disabled={disabled}
          >
            <div className="flex items-center gap-3 w-full">
              <CalendarBlankIcon className="size-4 text-muted-foreground shrink-0" />
              {hasSelection ? (
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">Start</span>
                    <span className="text-sm font-medium">
                      {startValue ? `${format(startValue, "MMM d")} · ${formatTime(startValue)}` : "–"}
                    </span>
                  </div>
                  <ArrowRightIcon className="size-3.5 text-muted-foreground shrink-0 mx-1" />
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">End</span>
                    <span className="text-sm font-medium">
                      {endValue ? `${format(endValue, "MMM d")} · ${formatTime(endValue)}` : "–"}
                    </span>
                  </div>
                </div>
              ) : (
                <span className="text-sm">Select date and time range</span>
              )}
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-3 space-y-3">
            <Calendar
              mode="range"
              selected={dateRange}
              onSelect={handleDateRangeSelect}
              numberOfMonths={isMobile ? 1 : 2}
              disabled={
                minDate
                  ? (date) => {
                      const minDateOnly = new Date(minDate);
                      minDateOnly.setHours(0, 0, 0, 0);
                      const dateOnly = new Date(date);
                      dateOnly.setHours(0, 0, 0, 0);
                      return dateOnly < minDateOnly;
                    }
                  : undefined
              }
              autoFocus
            />

            <div className="border-t pt-3">
              <div className="grid grid-cols-2 gap-4">
                <TimePicker
                  label="Start time"
                  value={internalStart}
                  onChange={setInternalStart}
                  disabled={!internalStart || disabled}
                />
                <TimePicker
                  label="End time"
                  value={internalEnd}
                  onChange={setInternalEnd}
                  disabled={!internalEnd || disabled}
                />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
