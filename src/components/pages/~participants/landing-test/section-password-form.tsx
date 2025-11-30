import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LockKeyIcon } from "@phosphor-icons/react/dist/csr/LockKey";
import { useState } from "react";
import { api } from "@convex/_generated/api";
import { useMutation } from "convex/react";
import { getErrorMessage } from "@/lib/utils";
import type { Id } from "@convex/_generated/dataModel";

const SectionPasswordForm = ({ testId }: { testId: Id<"test"> }) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const createTestSession = useMutation(
    api.participant.testSession.enterPassword
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsVerifying(true);
    try {
      await createTestSession({ testId, password });
      setIsVerifying(false);
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to create test session");
      setError(errorMessage);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background flex items-center justify-center">
      <div className="text-center space-y-4 max-w-sm w-full px-6">
        <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <LockKeyIcon className="w-8 h-8 text-primary" weight="fill" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Password Protected</h2>
          <p className="text-muted-foreground text-sm">
            This test requires a password to access. Please enter the password provided by your instructor.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 pt-2">
          <Input
            id="password"
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            disabled={isVerifying}
            autoFocus
            className={`text-center ${error ? "border-destructive focus-visible:ring-destructive/20" : ""}`}
          />
          {error && (
            <p className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button
            type="submit"
            className="w-full"
            disabled={!password || isVerifying}
          >
            {isVerifying ? "Verifying..." : "Continue"}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground pt-2">
          Don't have the password? Contact your test administrator.
        </p>
      </div>
    </div>
  );
};

export default SectionPasswordForm;
