import Account from "../account";
import type { Id } from "@convex/_generated/dataModel";
import { Button } from "@/components/ui/button";

import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { useNavigate } from "@tanstack/react-router";
import { api } from "@convex/_generated/api";
import { useQuery } from "convex-helpers/react/cache";
import { CountdownTimer } from "@/components/shared/countdown-timer";

const SectionNavbar = ({
  testId,
  testAttemptId,
}: {
  testId: Id<"test">;
  testAttemptId: Id<"testAttempt">;
}) => {
  const navigate = useNavigate();
  const onBack = () => {
    navigate({ to: `/s/${testId}` });
  };

  const test = useQuery(api.participant.test.getById, {
    id: testId,
  });

  const testAttempt = useQuery(api.participant.testAttempt.getById, {
    id: testAttemptId,
  });

  const testSections = useQuery(api.participant.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  const currentSection = testSections?.find(
    (section) => section._id === testAttempt?.testSectionId
  );

  if (!currentSection) return null;

  return (
    <div className="flex flex-row justify-between items-center h-14 px-4 sticky top-0 bg-background/80 backdrop-blur-lg z-10">
      <div className="flex flex-row gap-2 items-center">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeftIcon />
        </Button>
        <span>Section 1</span>
      </div>
      <div className="flex flex-row items-center gap-4 justify-end">
        
        {/* If section has its own duration*/}
        {test?.useSectionDurations && testAttempt && !testAttempt.finishedAt && (
          <CountdownTimer
            startedAt={testAttempt.startedAt}
            durationMinutes={currentSection.duration!}
          />
        )}

        {/* If section has no duration, show test's duration instead */}
        {!test?.useSectionDurations && test?.scheduledEndAt && test?.scheduledStartAt && (
          <CountdownTimer
            startedAt={test?.scheduledStartAt}
            durationMinutes={(test?.scheduledEndAt - test?.scheduledStartAt) / 60000}
          />
        )}
        <Account />
      </div>
    </div>
  );
};

export default SectionNavbar;
