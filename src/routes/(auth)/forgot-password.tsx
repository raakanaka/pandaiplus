import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useAction } from "convex/react";
import { api } from "@convex/_generated/api";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { EnvelopeSimpleIcon } from "@phosphor-icons/react/dist/csr/EnvelopeSimple";
import { z } from "zod";
import { getSeoMeta } from "@/lib/seo";
import { motion } from "motion/react";
import { parseError } from "@/lib/utils";

const searchSchema = z.object({
  callbackUrl: z.string().optional(),
});

export const Route = createFileRoute("/(auth)/forgot-password")({
  component: ForgotPasswordPage,
  validateSearch: searchSchema,
  head: () => getSeoMeta({
    title: "Forgot Password - Evaly",
    description: "Reset your Evaly account password.",
    path: "/forgot-password",
  }),
});

function ForgotPasswordPage() {
  const { callbackUrl } = useSearch({ from: "/(auth)/forgot-password" });
  const requestReset = useAction(api.passwordReset.requestReset);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await requestReset({ email });
      setIsSubmitted(true);
    } catch (err) {
      const parsed = parseError(err, "Failed to send reset code");
      setError(parsed.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueToReset = () => {
    navigate({
      to: "/reset-password",
      search: { email, callbackUrl },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <motion.div
        className="w-full max-w-[360px] mx-auto px-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {isSubmitted ? (
          <motion.div
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.05, ease: [0.25, 0.1, 0.25, 1] }}
              className="mx-auto w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-6"
            >
              <EnvelopeSimpleIcon className="w-6 h-6 text-foreground" />
            </motion.div>

            <h1 className="text-xl font-medium tracking-tight mb-2">
              Check your email
            </h1>
            <p className="text-sm text-muted-foreground mb-6">
              We've sent a reset code to{" "}
              <span className="font-medium text-foreground">{email}</span>
            </p>

            <Button
              size="lg"
              className="w-full mb-4"
              onClick={handleContinueToReset}
            >
              Enter reset code
            </Button>

            <p className="text-[11px] text-muted-foreground/60 mb-8">
              Didn't receive it? Check spam or{" "}
              <button
                type="button"
                onClick={() => setIsSubmitted(false)}
                className="underline underline-offset-2 hover:text-muted-foreground"
              >
                try again
              </button>
            </p>

            <Link
              to="/login"
              search={{ callbackUrl }}
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Back to sign in
            </Link>
          </motion.div>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
              className="text-center mb-8"
            >
              <h1 className="text-xl font-medium tracking-tight mb-2">
                Forgot password?
              </h1>
              <p className="text-sm text-muted-foreground">
                No worries, we'll send you a reset code
              </p>
            </motion.div>

            <motion.form
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.4, delay: 0.05, ease: [0.25, 0.1, 0.25, 1] }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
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
                  autoFocus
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
                Send reset code
              </Button>
            </motion.form>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="mt-8 text-center"
            >
              <Link
                to="/login"
                search={{ callbackUrl }}
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeftIcon className="w-4 h-4" />
                Back to sign in
              </Link>
            </motion.div>
          </>
        )}
      </motion.div>
    </div>
  );
}
