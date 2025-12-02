import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalendarBlankIcon } from "@phosphor-icons/react/dist/csr/CalendarBlank";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { useState, useEffect } from "react";
import type { DateRange } from "react-day-picker";

// Time picker component
type TimePickerProps = {
  value: Date | undefined;
  onChange: (date: Date) => void;
  disabled?: boolean;
  label: string;
};

function TimePicker({ value, onChange, disabled, label }: TimePickerProps) {
  const hours = value ? value.getHours() : 0;
  const minutes = value ? value.getMinutes() : 0;
  const isPM = hours >= 12;
  const displayHour = hours % 12 || 12;

  const handleHourChange = (hourStr: string) => {
    if (!value) return;
    const hour = parseInt(hourStr, 10);
    const newDate = new Date(value);
    const newHour = isPM ? (hour === 12 ? 12 : hour + 12) : (hour === 12 ? 0 : hour);
    newDate.setHours(newHour);
    newDate.setSeconds(0);
    newDate.setMilliseconds(0);
    onChange(newDate);
  };

  const handleMinuteChange = (minuteStr: string) => {
    if (!value) return;
    const minute = parseInt(minuteStr, 10);
    const newDate = new Date(value);
    newDate.setMinutes(minute);
    newDate.setSeconds(0);
    newDate.setMilliseconds(0);
    onChange(newDate);
  };

  const handlePeriodChange = (period: string) => {
    if (!value) return;
    const newDate = new Date(value);
    const currentHour = newDate.getHours();
    if (period === "PM" && currentHour < 12) {
      newDate.setHours(currentHour + 12);
    } else if (period === "AM" && currentHour >= 12) {
      newDate.setHours(currentHour - 12);
    }
    onChange(newDate);
  };

  const hourOptions = Array.from({ length: 12 }, (_, i) => i + 1);
  const minuteOptions = Array.from({ length: 12 }, (_, i) => i * 5);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <ClockIcon className="size-3.5 text-muted-foreground" />
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
      </div>
      <div className="flex gap-1">
        <Select
          value={value ? displayHour.toString() : undefined}
          onValueChange={handleHourChange}
          disabled={disabled}
        >
          <SelectTrigger className="w-[52px] h-9 px-2">
            <SelectValue placeholder="--" />
          </SelectTrigger>
          <SelectContent>
            {hourOptions.map((hour) => (
              <SelectItem key={hour} value={hour.toString()}>
                {hour}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="flex items-center text-muted-foreground">:</span>
        <Select
          value={value ? minutes.toString() : undefined}
          onValueChange={handleMinuteChange}
          disabled={disabled}
        >
          <SelectTrigger className="w-[52px] h-9 px-2">
            <SelectValue placeholder="--" />
          </SelectTrigger>
          <SelectContent>
            {minuteOptions.map((minute) => (
              <SelectItem key={minute} value={minute.toString()}>
                {minute.toString().padStart(2, "0")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={value ? (isPM ? "PM" : "AM") : undefined}
          onValueChange={handlePeriodChange}
          disabled={disabled}
        >
          <SelectTrigger className="w-[58px] h-9 px-2">
            <SelectValue placeholder="--" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="AM">AM</SelectItem>
            <SelectItem value="PM">PM</SelectItem>
          </SelectContent>
        </Select>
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

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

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

    if (range.from) {
      const newStartDate = new Date(range.from);
      if (startValue) {
        newStartDate.setHours(startValue.getHours());
        newStartDate.setMinutes(startValue.getMinutes());
      } else {
        const tenMinutesFromNow = new Date(Date.now() + 10 * 60 * 1000);
        newStartDate.setHours(tenMinutesFromNow.getHours());
        newStartDate.setMinutes(tenMinutesFromNow.getMinutes());
      }
      onStartChange(newStartDate);
    } else {
      onStartChange(undefined);
    }

    if (range.to) {
      const newEndDate = new Date(range.to);
      if (endValue) {
        newEndDate.setHours(endValue.getHours());
        newEndDate.setMinutes(endValue.getMinutes());
      } else {
        let baseTime: Date;
        if (startValue) {
          baseTime = new Date(startValue);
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
      onEndChange(newEndDate);
    } else {
      onEndChange(undefined);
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
      <Popover open={open} onOpenChange={setOpen}>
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
                  value={startValue}
                  onChange={onStartChange}
                  disabled={!startValue || disabled}
                />
                <TimePicker
                  label="End time"
                  value={endValue}
                  onChange={onEndChange}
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
