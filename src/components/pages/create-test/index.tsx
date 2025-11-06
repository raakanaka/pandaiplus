import { useNavigate } from "@tanstack/react-router";
import { Clock, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";
import { useState } from "react";
import { toast } from "sonner";

type TestType = "live" | "self-paced";

export default function CreateTestPage() {
  const navigate = useNavigate();
  const createTest = useMutation(api.organizer.test.createTest);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateTest = async (type: TestType) => {
    setIsCreating(true);
    try {
      const testId = await createTest({ type });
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
          <p className="text-muted-foreground">Choose your test type</p>
        </div>

        {/* Minimal Horizontal Cards - Stacked */}
        <div className="space-y-3">
          {/* Flexible (Self-paced) */}
          <button
            type="button"
            className={cn(
              "group w-full p-3 rounded-lg border-2 flex gap-3 text-left",
              "hover:border-primary",
              "border-border bg-background",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
            onClick={() => handleCreateTest("self-paced")}
            disabled={isCreating}
          >
            <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-muted">
              <Clock className="size-6" />
            </div>
            <div className="flex-1">
              <div className="font-medium text-base mb-0.5">Flexible</div>
              <div className="text-sm text-muted-foreground">
                Start anytime within schedule window
              </div>
              <div className="text-sm text-muted-foreground/70 mt-1">
                e.g., Hiring, Homework, Training
              </div>
            </div>
          </button>

          {/* Scheduled (Live) */}
          <button
            type="button"
            className={cn(
              "group w-full p-3 rounded-lg border-2 flex gap-3 text-left",
              "hover:border-primary",
              "border-border bg-background",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
            onClick={() => handleCreateTest("live")}
            disabled={isCreating}
          >
            <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-muted">
              <Calendar className="size-6" />
            </div>
            <div className="flex-1">
              <div className="font-medium text-base mb-0.5">Scheduled</div>
              <div className="text-sm text-muted-foreground">
                Everyone starts at the same time
              </div>
              <div className="text-sm text-muted-foreground/70 mt-1">
                e.g., School Exam, Quiz Competition, Final Exam
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
