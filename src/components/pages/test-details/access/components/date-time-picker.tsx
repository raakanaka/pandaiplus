import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";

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

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isSameDay = (date1: Date, date2: Date) => {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    );
  };

  function handleDateSelect(date: Date | undefined) {
    if (date) {
      // Preserve existing time if date already has one
      if (value) {
        date.setHours(value.getHours());
        date.setMinutes(value.getMinutes());
      }
      onChange(date);
    }
  }

  function handleTimeChange(type: "hour" | "minute", timeValue: string) {
    if (!value) return; // Require date selection first

    const newDate = new Date(value);

    if (type === "hour") {
      newDate.setHours(parseInt(timeValue, 10));
    } else if (type === "minute") {
      newDate.setMinutes(parseInt(timeValue, 10));
    }

    onChange(newDate);
  }

  const isTimeDisabled = (hour: number, minute?: number) => {
    if (!value || !minDate) return false;

    // Check if selected date is the same as minDate
    if (isSameDay(value, minDate)) {
      const now = new Date();
      if (minute !== undefined) {
        // Checking minute
        return (
          hour < minDate.getHours() ||
          (hour === minDate.getHours() && minute < minDate.getMinutes())
        );
      } else {
        // Checking hour
        return hour < minDate.getHours();
      }
    }
    return false;
  };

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
              format(value, "MM/dd/yyyy HH:mm")
            ) : (
              <span>MM/DD/YYYY HH:mm</span>
            )}
            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="sm:flex">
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
            />
            <div className="flex flex-col sm:flex-row sm:h-[300px] divide-y sm:divide-y-0 sm:divide-x">
              <ScrollArea className="w-64 sm:w-auto">
                <div className="flex sm:flex-col p-2">
                  {Array.from({ length: 24 }, (_, i) => i)
                    .reverse()
                    .map((hour) => (
                      <Button
                        key={hour}
                        size="icon"
                        variant={
                          value && value.getHours() === hour
                            ? "default"
                            : "ghost"
                        }
                        className="sm:w-full shrink-0 aspect-square"
                        onClick={() =>
                          handleTimeChange("hour", hour.toString())
                        }
                        disabled={!value || isTimeDisabled(hour)}
                        type="button"
                      >
                        {hour}
                      </Button>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" className="sm:hidden" />
              </ScrollArea>
              <ScrollArea className="w-64 sm:w-auto">
                <div className="flex sm:flex-col p-2">
                  {Array.from({ length: 12 }, (_, i) => i * 5).map((minute) => (
                    <Button
                      key={minute}
                      size="icon"
                      variant={
                        value && value.getMinutes() === minute
                          ? "default"
                          : "ghost"
                      }
                      className="sm:w-full shrink-0 aspect-square"
                      onClick={() =>
                        handleTimeChange("minute", minute.toString())
                      }
                      disabled={
                        !value || isTimeDisabled(value.getHours(), minute)
                      }
                      type="button"
                    >
                      {minute.toString().padStart(2, "0")}
                    </Button>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" className="sm:hidden" />
              </ScrollArea>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
