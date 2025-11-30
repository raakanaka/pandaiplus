import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { z } from "zod";
import { getSeoMeta } from "@/lib/seo";
import { motion } from "motion/react";
import { parseError } from "@/lib/utils";

const searchSchema = z.object({
  email: z.string().optional(),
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
  const { email: emailFromSearch, callbackUrl } = useSearch({ from: "/(auth)/reset-password" });
  const { signIn } = useAuthActions();

  const [email, setEmail] = useState(emailFromSearch || "");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("email", email);
      formData.append("code", code);
      formData.append("newPassword", newPassword);
      formData.append("flow", "reset-verification");

      await signIn("password", formData);
      setIsSuccess(true);
    } catch (err) {
      const parsed = parseError(err, "Failed to reset password");
      setError(parsed.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-full max-w-[360px] mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="mx-auto w-14 h-14 rounded-full bg-green-500/10 flex items-center justify-center mb-6"
            >
              <CheckCircleIcon className="w-6 h-6 text-green-500" weight="fill" />
            </motion.div>

            <h1 className="text-xl font-medium tracking-tight mb-2">
              Password reset
            </h1>
            <p className="text-sm text-muted-foreground mb-8">
              Your password has been successfully reset
            </p>

            <Link to="/login" search={{ callbackUrl }}>
              <Button size="lg" className="w-full">
                Sign in
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-[360px] mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h1 className="text-xl font-medium tracking-tight mb-2">
            Set new password
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter the code from your email and choose a new password
          </p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {!emailFromSearch && (
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-medium text-muted-foreground">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="code" className="text-xs font-medium text-muted-foreground">
              Reset code
            </Label>
            <Input
              id="code"
              type="text"
              placeholder="Enter 8-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              autoComplete="one-time-code"
              autoFocus
              maxLength={8}
            />
            <p className="text-[11px] text-muted-foreground/60">
              Check your email for the reset code
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword" className="text-xs font-medium text-muted-foreground">
              New password
            </Label>
            <Input
              id="newPassword"
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              autoComplete="new-password"
              minLength={8}
            />
            <p className="text-[11px] text-muted-foreground/60">
              Must be at least 8 characters
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-xs font-medium text-muted-foreground">
              Confirm password
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
              minLength={8}
            />
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-destructive"
            >
              {error}
            </motion.p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={isLoading}
          >
            Reset password
          </Button>
        </motion.form>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-8 text-center"
        >
          <Link
            to="/forgot-password"
            search={{ callbackUrl }}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Request new code
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
