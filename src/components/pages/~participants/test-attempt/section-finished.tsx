import { Button } from "@/components/ui/button";
import type { Id } from "@convex/_generated/dataModel";
import { useNavigate } from "@tanstack/react-router";

const SectionFinished = ({ testId }: { testId: Id<"test"> }) => {
  const navigate = useNavigate();
  
  return (
    <div className="h-dvh flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-medium">This Section is Finished</h1>
        <p className="text-muted-foreground mt-2">
          This section is finished. You can return to test lobby
        </p>
        <Button variant="default" className="mt-4" onClick={() => navigate({ to: `/s/${testId}` })}>
          Return to Test Lobby
        </Button>
      </div>
    </div>
  );
};

export default SectionFinished;
