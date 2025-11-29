import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { z } from "zod";
import { getSeoMeta } from "@/lib/seo";

const searchSchema = z.object({
  token: z.string().optional(),
  callbackUrl: z.string().optional(),
});

export const Route = createFileRoute("/(auth)/reset-password")({
  component: ResetPasswordPage,
  validateSearch: searchSchema,
  head: () => getSeoMeta({
    title: "Reset Password - Evaly",
    description: "Create a new password for your Evaly account.",
    path: "/reset-password",
  }),
});

function ResetPasswordPage() {
  const { token, callbackUrl } = useSearch({ from: "/(auth)/reset-password" });
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // If no token, show invalid state
  if (!token) {
    return (
      <div className="flex flex-row min-h-screen">
        <div className="flex-1 min-h-screen flex flex-col items-center justify-center container">
          <div className="w-full max-w-sm text-center">
            <Link to="/" className="inline-block mb-6">
              <img src="/images/logo.svg" alt="Evaly" className="h-8 dark:invert" />
            </Link>
            <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
              <WarningCircleIcon className="w-6 h-6 text-destructive" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Invalid reset link</h1>
            <p className="text-muted-foreground mt-2 mb-6">
              This password reset link is invalid or has expired.
            </p>
            <Link to="/forgot-password">
              <Button size="lg" className="w-full">
                Request new link
              </Button>
            </Link>
          </div>
        </div>
        <div className="flex-1 h-screen hidden lg:block bg-[url('/images/login-bg.webp')] bg-cover bg-center" />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);

    // TODO: Implement password reset backend
    // For now, show a success message (simulated)
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
    }, 1000);
  };

  if (isSuccess) {
    return (
      <div className="flex flex-row min-h-screen">
        <div className="flex-1 min-h-screen flex flex-col items-center justify-center container">
          <div className="w-full max-w-sm text-center">
            <Link to="/" className="inline-block mb-6">
              <img src="/images/logo.svg" alt="Evaly" className="h-8 dark:invert" />
            </Link>
            <div className="mx-auto w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
              <CheckCircleIcon className="w-6 h-6 text-green-500" weight="fill" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Password reset</h1>
            <p className="text-muted-foreground mt-2 mb-6">
              Your password has been successfully reset. You can now sign in with your new password.
            </p>
            <Link to="/login" search={{ callbackUrl }}>
              <Button size="lg" className="w-full">
                Sign in
              </Button>
            </Link>
          </div>
        </div>
        <div className="flex-1 h-screen hidden lg:block bg-[url('/images/login-bg.webp')] bg-cover bg-center" />
      </div>
    );
  }

  return (
    <div className="flex flex-row min-h-screen">
      <div className="flex-1 min-h-screen flex flex-col items-center justify-center container">
        <div className="w-full max-w-sm">
          <Link to="/" className="inline-block mb-6">
            <img src="/images/logo.svg" alt="Evaly" className="h-8 dark:invert" />
          </Link>

          <div className="mb-8">
            <h1 className="text-2xl font-semibold tracking-tight">Set new password</h1>
            <p className="text-muted-foreground mt-1.5">
              Your new password must be different from previous passwords.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">New password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
                autoFocus
                minLength={8}
              />
              <p className="text-xs text-muted-foreground">
                Must be at least 8 characters
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                minLength={8}
              />
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <CircleNotchIcon size={16} className="animate-spin" />
              ) : (
                "Reset password"
              )}
            </Button>
          </form>
        </div>
      </div>

      <div className="flex-1 h-screen hidden lg:block bg-[url('/images/login-bg.webp')] bg-cover bg-center" />
    </div>
  );
}
