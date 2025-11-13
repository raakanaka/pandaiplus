import { Button } from "@/components/ui/button";
import { AccountDropdown } from "./navbar.lobby";
import { useParams } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import {
    DropdownMenu,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TextShimmer } from "@/components/ui/text-shimmer";
import type { DataModel } from "@convex/_generated/dataModel";
import usePresence from "@/hooks/presence/use-presence";
import { useEffect } from "react";
import { CountdownTimer } from "@/components/shared/countdown-timer";

interface NavbarAttemptProps {
  user: DataModel["users"]["document"];
  onTimeExpired?: () => void;
}

const NavbarAttempt = ({ user, onTimeExpired }: NavbarAttemptProps) => {
  const { attemptId, testId } = useParams({
    from: "/(participant)/s/$testId/$attemptId",
  });

  const testAttempt = useQuery(api.participant.testAttempt.getById, {
    id: attemptId as Id<"testAttempt">,
  });

  const testSections = useQuery(api.participant.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  const { updateData } = usePresence(testId as Id<"test">, user._id, {});

  useEffect(() => {
    if (!testAttempt) {
      return;
    }

    updateData({
      data: {
        testId: testId as Id<"test">,
        testSectionId: testAttempt.testSectionId,
      },
    });
  }, [testAttempt]);

  // Find current section's duration
  const currentSection = testSections?.find(
    (section) => section._id === testAttempt?.testSectionId
  );
  const hasDuration = currentSection?.duration && currentSection.duration > 0;

  return (
    <div className="flex flex-row justify-between items-center h-14 px-3 sm:px-4 w-full">
      <div className="flex flex-row items-center gap-2">
        <TestSectionDropdown />
      </div>
      <div className="flex flex-row items-center gap-1.5 sm:gap-2">
        {hasDuration && testAttempt && onTimeExpired && !testAttempt.finishedAt && (
          <CountdownTimer
            startedAt={testAttempt.startedAt}
            durationMinutes={currentSection.duration!}
            onTimeExpired={onTimeExpired}
          />
        )}
        <AccountDropdown user={user} />
      </div>
    </div>
  );
};

const TestSectionDropdown = () => {
  const { testId, attemptId } = useParams({
    from: "/(participant)/s/$testId/$attemptId",
  });

  const testAttempt = useQuery(api.participant.testAttempt.getById, {
    id: attemptId as Id<"testAttempt">,
  });
  const testSections = useQuery(api.participant.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  const selectedTestSection = testAttempt?.testSectionId;

  if (testSections === undefined) {
    return <TextShimmer>Loading...</TextShimmer>;
  }

  if (testSections.length === 1) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={"outline"}>
          {testSections?.find((section) => section._id === selectedTestSection)
            ?.title || `Section 1`}
        </Button>
      </DropdownMenuTrigger>
    </DropdownMenu>
  );
};
export default NavbarAttempt;
