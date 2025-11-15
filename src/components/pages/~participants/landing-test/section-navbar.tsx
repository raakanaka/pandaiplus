import { useEffect, useState } from "react";
import Account from "../account";
import { Image } from "@/components/ui/image";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Skeleton } from "@/components/ui/skeleton";
import OrganizerInfo from "../organizer-info";
import TimeAndDate from "../time-and-date";

const SectionNavbar = ({ testId }: { testId: Id<"test"> }) => {
  return (
    <div className="flex flex-row justify-between items-center h-14 px-4 sticky top-0 bg-background z-10">
      <OrganizerInfo testId={testId} />
      <div className="flex flex-row items-center gap-4 justify-end">
        <TimeAndDate />
        <Account />
      </div>
    </div>
  );
};

export default SectionNavbar;
