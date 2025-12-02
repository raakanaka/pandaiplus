import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";
import { RocketLaunchIcon } from "@phosphor-icons/react/dist/csr/RocketLaunch";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ChartLineIcon } from "@phosphor-icons/react/dist/csr/ChartLine";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";

export function DashboardWelcome() {
  const navigate = useNavigate();
  const { handleError } = useConvexErrorHandler();
  const [isCreating, setIsCreating] = useState(false);
  const createTest = useMutation(api.organizer.test.createTest);

  const handleCreateTest = async () => {
    try {
      setIsCreating(true);
      const testId = await createTest({});
      if (!testId) {
        toast.error("Failed to create test");
        return;
      }
      navigate({
        to: "/app/tests/$testId/questions",
        params: { testId },
      });
    } catch (error) {
      handleError(error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div className="max-w-xl w-full text-center">
        {/* Icon */}
        <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-primary/10 text-primary mb-6">
          <RocketLaunchIcon className="size-8" weight="duotone" />
        </div>

        {/* Heading */}
        <h1 className="text-2xl md:text-3xl font-medium tracking-tight mb-3">
          Create your first test
        </h1>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          Get started in under a minute. Add questions, customize settings, and share with participants.
        </p>

        {/* CTA */}
        <Button
          size="lg"
          onClick={handleCreateTest}
          disabled={isCreating}
          className="mb-12"
        >
          {isCreating ? (
            <CircleNotchIcon className="size-4 animate-spin" />
          ) : (
            <LightningIcon className="size-4" weight="fill" />
          )}
          {isCreating ? "Creating..." : "Create Test"}
          {!isCreating && <ArrowRightIcon className="size-4" />}
        </Button>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
          <div className="p-4 rounded-xl border bg-card">
            <div className="size-9 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-3">
              <LightningIcon className="size-4 text-emerald-600" weight="fill" />
            </div>
            <h3 className="text-sm font-medium mb-1">AI-Powered</h3>
            <p className="text-xs text-muted-foreground">
              Generate questions instantly with AI or import from files
            </p>
          </div>

          <div className="p-4 rounded-xl border bg-card">
            <div className="size-9 rounded-lg bg-blue-500/10 flex items-center justify-center mb-3">
              <UsersIcon className="size-4 text-blue-600" weight="fill" />
            </div>
            <h3 className="text-sm font-medium mb-1">Live Monitoring</h3>
            <p className="text-xs text-muted-foreground">
              Watch participants in real-time as they take your test
            </p>
          </div>

          <div className="p-4 rounded-xl border bg-card">
            <div className="size-9 rounded-lg bg-violet-500/10 flex items-center justify-center mb-3">
              <ChartLineIcon className="size-4 text-violet-600" weight="fill" />
            </div>
            <h3 className="text-sm font-medium mb-1">Instant Results</h3>
            <p className="text-xs text-muted-foreground">
              Auto-graded results with detailed analytics
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
