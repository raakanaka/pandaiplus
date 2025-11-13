import { useMemo } from "react";

export const useDateTimeFormat = (start?: number, end?: number) => {
    return useMemo(() => {
        if (!start || !end) return "";
    
        const startDate = new Date(start);
        const endDate = new Date(end);
    
        const startDay = startDate.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        });
        const endDay = endDate.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        });
    
        const startTime = startDate.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        });
        const endTime = endDate.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        });
    
        // Check if same day
        if (startDate.toDateString() === endDate.toDateString()) {
          return `${startDay} • ${startTime} - ${endTime}`;
        } else {
          return `${startDay} • ${startTime} - ${endDay} • ${endTime}`;
        }
      }, [start, end]);
    
};