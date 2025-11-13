import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FolderSimpleLockIcon } from "@phosphor-icons/react/dist/csr/FolderSimpleLock";
import { CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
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
    <div className="h-dvh flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        <FolderSimpleLockIcon className="size-10 mb-2" weight="duotone" />
        <CardTitle>Enter the password to access the test</CardTitle>
        <form onSubmit={handleSubmit} className="mt-4">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setError("");
            }}
            disabled={isVerifying}
            autoFocus
            className={error ? "bg-destructive/10 focus-visible:ring-destructive/20" : ""}
          />
          {error ? (
            <p className="text-sm text-destructive text-left">
              {error}
            </p>
          ) : null}
          <Button
            type="submit"
            className="mt-4 w-full"
            disabled={!password || isVerifying}
          >
            {isVerifying ? "Verifying..." : "Continue"}
          </Button>
        </form>
        <p className="text-xs text-muted-foreground mt-2 max-w-md">
          If you don't have the password, please contact the administrator.
        </p>
      </div>
    </div>
  );
};

export default SectionPasswordForm;
