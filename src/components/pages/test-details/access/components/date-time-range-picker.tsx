import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {Calendar as CalendarIcon} from "@phosphor-icons/react/dist/csr/Calendar";
import { useState, useEffect } from "react";
import type { DateRange } from "react-day-picker";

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
  label = "Schedule",
}: DateTimeRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile viewport
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Convert Date to HH:mm format
  const dateToTimeString = (date: Date | undefined) => {
    if (!date) return "";
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  const startTimeValue = dateToTimeString(startValue);
  const endTimeValue = dateToTimeString(endValue);

  // Convert to DateRange for the Calendar component
  const dateRange: DateRange | undefined =
    startValue || endValue
      ? {
          from: startValue,
          to: endValue,
        }
      : undefined;

  function handleDateRangeSelect(range: DateRange | undefined) {
    if (!range) {
      onStartChange(undefined);
      onEndChange(undefined);
      return;
    }

    // Handle start date
    if (range.from) {
      const newStartDate = new Date(range.from);
      if (startValue) {
        // Preserve existing time
        newStartDate.setHours(startValue.getHours());
        newStartDate.setMinutes(startValue.getMinutes());
      } else {
        // Default to 10 minutes from now
        const tenMinutesFromNow = new Date(Date.now() + 10 * 60 * 1000);
        newStartDate.setHours(tenMinutesFromNow.getHours());
        newStartDate.setMinutes(tenMinutesFromNow.getMinutes());
      }
      onStartChange(newStartDate);
    } else {
      onStartChange(undefined);
    }

    // Handle end date
    if (range.to) {
      const newEndDate = new Date(range.to);
      if (endValue) {
        // Preserve existing time
        newEndDate.setHours(endValue.getHours());
        newEndDate.setMinutes(endValue.getMinutes());
      } else {
        // Default to 1 hour from start time
        // Start time is either the existing startValue or will be 10 minutes from now
        let baseTime: Date;
        if (startValue) {
          baseTime = new Date(startValue);
        } else if (range.from) {
          // Use the newly set start date (10 minutes from now)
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
      onEndChange(newEndDate);
    } else {
      onEndChange(undefined);
    }
  }

  function handleStartTimeChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!startValue) return;

    const timeValue = e.target.value;
    if (!timeValue) return; // Handle empty input

    const [hoursStr, minutesStr] = timeValue.split(":");
    const hours = parseInt(hoursStr, 10);
    const minutes = parseInt(minutesStr, 10);

    // Only update if we have valid numbers
    if (isNaN(hours) || isNaN(minutes)) return;

    const newDate = new Date(startValue);
    newDate.setHours(hours);
    newDate.setMinutes(minutes);
    newDate.setSeconds(0);
    newDate.setMilliseconds(0);

    onStartChange(newDate);
  }

  function handleEndTimeChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!endValue) return;

    const timeValue = e.target.value;
    if (!timeValue) return; // Handle empty input

    const [hoursStr, minutesStr] = timeValue.split(":");
    const hours = parseInt(hoursStr, 10);
    const minutes = parseInt(minutesStr, 10);

    // Only update if we have valid numbers
    if (isNaN(hours) || isNaN(minutes)) return;

    const newDate = new Date(endValue);
    newDate.setHours(hours);
    newDate.setMinutes(minutes);
    newDate.setSeconds(0);
    newDate.setMilliseconds(0);

    onEndChange(newDate);
  }

  function formatTime(date: Date) {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, "0");
    return `${displayHours}:${displayMinutes} ${ampm}`;
  }

  function formatDisplayValue() {
    if (!startValue && !endValue) {
      return "Pick a date range and time";
    }

    if (startValue && !endValue) {
      return `${format(startValue, "MMM d, yyyy")} at ${formatTime(startValue)}`;
    }

    if (!startValue && endValue) {
      return `Until ${format(endValue, "MMM d, yyyy")} at ${formatTime(endValue)}`;
    }

    if (startValue && endValue) {
      // Check if same day
      const isSameDay =
        startValue.getDate() === endValue.getDate() &&
        startValue.getMonth() === endValue.getMonth() &&
        startValue.getFullYear() === endValue.getFullYear();

      if (isSameDay) {
        return `${format(startValue, "MMM d, yyyy")} • ${formatTime(startValue)} - ${formatTime(endValue)}`;
      } else {
        return `${format(startValue, "MMM d, yyyy")} ${formatTime(startValue)} - ${format(endValue, "MMM d, yyyy")} ${formatTime(endValue)}`;
      }
    }

    return "Pick a date range and time";
  }

  return (
    <div className={cn("space-y-2", className)}>
      {label && <Label>{label}</Label>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="secondary"
            className={cn(
              "w-full justify-start text-left font-normal",
              !startValue && !endValue && "text-muted-foreground",
            )}
            disabled={disabled}
          >
            {formatDisplayValue()}
            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 max-h-[80vh] overflow-y-auto" align="start">
          <div className="p-3">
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
              initialFocus
            />
            <div className="pt-3 grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs sm:text-sm font-semibold">Start time</Label>
                <Input
                  type="time"
                  value={startTimeValue}
                  onChange={handleStartTimeChange}
                  disabled={!startValue || disabled}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs sm:text-sm font-semibold">End time</Label>
                <Input
                  type="time"
                  value={endTimeValue}
                  onChange={handleEndTimeChange}
                  disabled={!endValue || disabled}
                />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
