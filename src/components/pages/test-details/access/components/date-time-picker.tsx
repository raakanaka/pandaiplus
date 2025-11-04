import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { memo } from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

type DateTimePickerProps = {
  label: string;
  date: Date | undefined;
  time: string;
  datePickerOpen: boolean;
  onDateChange: (date: Date | undefined) => void;
  onTimeChange: (time: string) => void;
  onDatePickerOpenChange: (open: boolean) => void;
};

export const DateTimePicker = memo(function DateTimePicker({
  label,
  date,
  time,
  datePickerOpen,
  onDateChange,
  onTimeChange,
  onDatePickerOpenChange,
}: DateTimePickerProps) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Popover open={datePickerOpen} onOpenChange={onDatePickerOpenChange}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal flex-1",
                !date && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 size-4" />
              {date ? format(date, "PPP") : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(newDate) => {
                onDateChange(newDate);
                onDatePickerOpenChange(false);
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        <Input
          type="time"
          step="1"
          value={time}
          onChange={(e) => onTimeChange(e.target.value)}
          className="w-[140px]"
        />
      </div>
    </div>
  );
});
