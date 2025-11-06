import { useNavigate } from "@tanstack/react-router";
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function CreateTestPage() {
  const navigate = useNavigate();
  const createTest = useMutation(api.organizer.test.createTest);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateTest = async () => {
    setIsCreating(true);
    try {
      const testId = await createTest({});
      toast.success("Test created successfully");

      // Navigate to test details page (replace to prevent going back to create page)
      navigate({
        to: "/app/tests/$testId/questions",
        params: { testId },
        replace: true,
      });
    } catch (error) {
      toast.error("Failed to create test");
      console.error(error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="w-full min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-medium mb-2">Create Test</h1>
          <p className="text-muted-foreground">Create a new test to start adding questions</p>
        </div>

        <Button
          onClick={handleCreateTest}
          disabled={isCreating}
          size="lg"
          className="w-full"
        >
          {isCreating && <Loader2 className="size-4 animate-spin" />}
          Create Test
        </Button>
      </div>
    </div>
  );
}
