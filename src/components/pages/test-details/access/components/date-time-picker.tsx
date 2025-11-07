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
import { CalendarIcon, Clock } from "lucide-react";
import { useState, useRef, useEffect } from "react";

type DateTimePickerProps = {
  label: string;
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  className?: string;
  minDate?: Date;
  disabled?: boolean;
};

export function DateTimePicker({
  label,
  value,
  onChange,
  className,
  minDate,
  disabled = false,
}: DateTimePickerProps) {
  const [open, setOpen] = useState(false);
  const [timeInput, setTimeInput] = useState("");
  const timeInputRef = useRef<HTMLInputElement>(null);

  // Initialize time input when value changes
  useEffect(() => {
    if (value) {
      const hours = value.getHours();
      const minutes = value.getMinutes();
      setTimeInput(`${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`);
    } else {
      setTimeInput("");
    }
  }, [value]);

  function handleDateSelect(date: Date | undefined) {
    if (date) {
      // If we already have a value, preserve the time
      if (value) {
        date.setHours(value.getHours());
        date.setMinutes(value.getMinutes());
      } else {
        // Default to current time if no previous value
        const now = new Date();
        date.setHours(now.getHours());
        date.setMinutes(now.getMinutes());
      }
      onChange(date);
    } else {
      onChange(undefined);
    }
  }

  function handleTimeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const timeValue = e.target.value;
    setTimeInput(timeValue);

    // Parse time input (HH:mm format)
    const [hoursStr, minutesStr] = timeValue.split(":");
    const hours = parseInt(hoursStr, 10);
    const minutes = parseInt(minutesStr, 10);

    if (
      !isNaN(hours) &&
      !isNaN(minutes) &&
      hours >= 0 &&
      hours < 24 &&
      minutes >= 0 &&
      minutes < 60
    ) {
      if (!value) {
        // If no date selected, use today
        const newDate = new Date();
        newDate.setHours(hours);
        newDate.setMinutes(minutes);
        newDate.setSeconds(0);
        newDate.setMilliseconds(0);
        onChange(newDate);
      } else {
        // Update existing date
        const newDate = new Date(value);
        newDate.setHours(hours);
        newDate.setMinutes(minutes);
        newDate.setSeconds(0);
        newDate.setMilliseconds(0);

        // Check if time is valid based on minDate
        if (minDate) {
          const minDateOnly = new Date(minDate);
          minDateOnly.setHours(0, 0, 0, 0);
          const newDateOnly = new Date(newDate);
          newDateOnly.setHours(0, 0, 0, 0);

          // If same day as minDate, check time
          if (newDateOnly.getTime() === minDateOnly.getTime()) {
            if (newDate.getTime() < minDate.getTime()) {
              // Time is before minDate, don't update
              return;
            }
          }
        }

        onChange(newDate);
      }
    }
  }

  function handleTimeBlur() {
    // Reformat time on blur to ensure proper format
    if (value) {
      const hours = value.getHours();
      const minutes = value.getMinutes();
      setTimeInput(`${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`);
    }
  }

  function formatDisplayValue(date: Date) {
    const formattedDate = format(date, "MMM d, yyyy");
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, "0");

    return `${formattedDate} at ${displayHours}:${displayMinutes} ${ampm}`;
  }

  return (
    <div className={cn("space-y-2", className)}>
      <Label>{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal",
              !value && "text-muted-foreground",
            )}
            disabled={disabled}
          >
            {value ? (
              formatDisplayValue(value)
            ) : (
              <span>Pick a date and time</span>
            )}
            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-3 space-y-3">
            <Calendar
              mode="single"
              selected={value}
              onSelect={handleDateSelect}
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
            <div className="border-t pt-3 space-y-2">
              <Label htmlFor="time-input" className="text-sm flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Time
              </Label>
              <Input
                id="time-input"
                ref={timeInputRef}
                type="time"
                value={timeInput}
                onChange={handleTimeChange}
                onBlur={handleTimeBlur}
                disabled={!value || disabled}
                className="w-full"
                placeholder="HH:MM"
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
