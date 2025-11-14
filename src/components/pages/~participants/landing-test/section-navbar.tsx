import { useEffect, useState } from "react";
import Account from "../account";
import { Image } from "@/components/ui/image";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Skeleton } from "@/components/ui/skeleton";

const SectionNavbar = ({ testId }: { testId: Id<"test"> }) => {
  return (
    <div className="flex flex-row justify-between items-center h-16 px-4 sticky top-0 bg-background z-10">
      <OrganizerInfo testId={testId} />
      <div className="flex flex-row items-center gap-4 justify-end">
        <TimeAndDate />
        <Account />
      </div>
    </div>
  );
};

const OrganizerInfo = ({ testId }: { testId: Id<"test"> }) => {
  const organizationInfoByTestId = useQuery(
    api.participant.test.getOrganizationInfoByTestId,
    {
      testId: testId,
    }
  );

  if (!organizationInfoByTestId) {
    return (
      <div className="flex flex-row items-center gap-4">
        <Skeleton className="w-10 h-10" />
        <Skeleton className="w-20 h-4" />
      </div>
    );
  }

  return (
    <div className="flex flex-row items-center gap-4 select-none">
      <Image
        src={organizationInfoByTestId.image || ""}
        alt="Logo"
        width={32}
        height={32}
        className="rounded-lg"
      />
      <div>
        <p className="text-xs text-muted-foreground">Organized by</p>
        <p className="text-sm font-medium">
          {organizationInfoByTestId.name || "Unknown Organization"}
        </p>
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
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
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
