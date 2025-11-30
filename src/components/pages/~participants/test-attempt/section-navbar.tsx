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
      <div className="flex flex-row items-center gap-2 sm:gap-4 justify-end">
        {testAttempt && !testAttempt.finishedAt && (() => {
          // Calculate section duration remaining (in minutes)
          let sectionDurationRemaining: number | null = null;
          if (test?.useSectionDurations && currentSection.duration) {
            const sectionEndTime = testAttempt.startedAt + (currentSection.duration * 60 * 1000);
            sectionDurationRemaining = (sectionEndTime - Date.now()) / 60000;
          }

          // Calculate test window remaining (in minutes)
          let testWindowRemaining: number | null = null;
          if (test?.scheduledEndAt) {
            testWindowRemaining = (test.scheduledEndAt - Date.now()) / 60000;
          }

          // Determine which constraint is more limiting
          let timerToShow: { startedAt: number; durationMinutes: number; label: string } | null = null;

          if (sectionDurationRemaining !== null && testWindowRemaining !== null) {
            // Both exist - show the minimum (most constraining)
            if (sectionDurationRemaining <= testWindowRemaining) {
              timerToShow = {
                startedAt: testAttempt.startedAt,
                durationMinutes: currentSection.duration!,
                label: "Section ends"
              };
            } else {
              timerToShow = {
                startedAt: Date.now(),
                durationMinutes: testWindowRemaining,
                label: "Test closes"
              };
            }
          } else if (sectionDurationRemaining !== null) {
            // Only section duration
            timerToShow = {
              startedAt: testAttempt.startedAt,
              durationMinutes: currentSection.duration!,
              label: "Section ends"
            };
          } else if (testWindowRemaining !== null) {
            // Only test window
            timerToShow = {
              startedAt: Date.now(),
              durationMinutes: testWindowRemaining,
              label: "Test closes"
            };
          }

          if (!timerToShow) return null;

          return (
            <div className="flex flex-row items-center gap-1.5">
              <span className="text-[10px] sm:text-xs text-muted-foreground font-medium hidden sm:inline">
                {timerToShow.label}:
              </span>
              <CountdownTimer
                startedAt={timerToShow.startedAt}
                durationMinutes={timerToShow.durationMinutes}
              />
            </div>
          );
        })()}
        <Account />
      </div>
    </div>
  );
};

export default SectionNavbar;
