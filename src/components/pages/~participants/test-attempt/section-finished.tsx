import { Button } from "@/components/ui/button";
import type { Id } from "@convex/_generated/dataModel";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";

const SectionFinished = ({ testId }: { testId: Id<"test"> }) => {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 z-50 bg-background flex items-center justify-center">
      <div className="text-center space-y-4 max-w-md px-6">
        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
          <CheckCircleIcon className="w-8 h-8 text-emerald-500" weight="fill" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Section Complete</h2>
          <p className="text-muted-foreground text-sm">
            You've finished this section. Your answers have been saved successfully.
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

export default SectionFinished;
