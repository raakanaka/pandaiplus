import { useEffect, useState } from "react";

const SectionNavbar = () => {
  return (
    <div className="flex flex-row justify-between items-center h-16 px-4">
      <div />
      <div className="flex flex-row items-center gap-4 justify-end">
        <TimeAndDate />
        <div className="size-10 rounded-full bg-muted" />
      </div>
    </div>
  );
};

const TimeAndDate = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="flex flex-row items-center gap-2 select-none text-sm text-muted-foreground">
      <p>{formatTime(currentTime)}</p>
      <p className="text-muted-foreground/50 text-xl"> • </p>
      <p>{formatDate(currentTime)}</p>
    </div>
  );
};

export default SectionNavbar;
