import { Button } from "@/components/ui/button";
import type { Id } from "@convex/_generated/dataModel";
import { useNavigate } from "@tanstack/react-router";
import { TimerIcon } from "@phosphor-icons/react/dist/csr/Timer";

const SectionDurationExpired = ({ testId }: { testId: Id<"test"> }) => {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 z-50 bg-background flex items-center justify-center">
      <div className="text-center space-y-4 max-w-md px-6">
        <div className="mx-auto w-16 h-16 rounded-full bg-orange-500/10 flex items-center justify-center">
          <TimerIcon className="w-8 h-8 text-orange-500" weight="fill" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Time's Up</h2>
          <p className="text-muted-foreground text-sm">
            The time limit for this section has expired. Your answers have been automatically saved.
          </p>
        </div>
        <Button
          variant="default"
          className="mt-2"
          onClick={() => navigate({ to: `/s/${testId}` })}
        >
          Return to Test Lobby
        </Button>
      </div>
    </div>
  );
};

export default SectionDurationExpired;