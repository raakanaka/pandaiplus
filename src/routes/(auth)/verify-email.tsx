import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useMutation, useAction, useQuery } from "convex/react";
import { useConvexAuth } from "convex/react";
import { api } from "@convex/_generated/api";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { EnvelopeSimpleIcon } from "@phosphor-icons/react/dist/csr/EnvelopeSimple";
import { getSeoMeta } from "@/lib/seo";
import { motion } from "motion/react";
import { parseError } from "@/lib/utils";
import LoadingScreen from "@/components/shared/loading-screen";

export const Route = createFileRoute("/(auth)/verify-email")({
  component: VerifyEmailPage,
  head: () =>
    getSeoMeta({
      title: "Verify Email - Evaly",
      description: "Verify your email address to complete your registration.",
      path: "/verify-email",
    }),
});

function VerifyEmailPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const verificationStatus = useQuery(api.emailVerification.getVerificationStatus);

  const requestVerification = useAction(api.emailVerification.requestVerification);
  const verifyEmail = useMutation(api.emailVerification.verifyEmail);

  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const email = verificationStatus?.email;

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate({ to: "/login", replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Redirect to choose if already verified
  useEffect(() => {
    if (verificationStatus?.isVerified) {
      navigate({ to: "/choose", replace: true });
    }
  }, [verificationStatus, navigate]);

  // Cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleSendCode = async () => {
    if (!email) return;

    setIsSending(true);
    setError(null);

    try {
      await requestVerification({ email });
      setCodeSent(true);
      setResendCooldown(60);
    } catch (err) {
      const parsed = parseError(err, "Failed to send verification code");
      setError(parsed.message);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setError(null);
    setIsLoading(true);

    try {
      await verifyEmail({ email, code });
      setIsSuccess(true);

      // Redirect after short delay
      setTimeout(() => {
        navigate({ to: "/choose", replace: true });
      }, 1500);
    } catch (err) {
      const parsed = parseError(err, "Failed to verify email");
      setError(parsed.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading while checking auth/verification status
  if (authLoading || verificationStatus === undefined) {
    return <LoadingScreen />;
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          className="w-full max-w-[360px] mx-auto px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: 0.3,
                delay: 0.05,
                ease: [0.25, 0.1, 0.25, 1],
              }}
              className="mx-auto w-14 h-14 rounded-full bg-green-500/10 flex items-center justify-center mb-6"
            >
              <CheckCircleIcon
                className="w-6 h-6 text-green-500"
                weight="fill"
              />
            </motion.div>

            <h1 className="text-xl font-medium tracking-tight mb-2">
              Email verified
            </h1>
            <p className="text-sm text-muted-foreground">
              Redirecting you to continue...
            </p>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // Initial state: Show "Send verification code" button
  if (!codeSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          className="w-full max-w-[360px] mx-auto px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-center mb-8"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: 0.3,
                delay: 0.05,
                ease: [0.25, 0.1, 0.25, 1],
              }}
              className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6"
            >
              <EnvelopeSimpleIcon className="w-6 h-6 text-primary" weight="fill" />
            </motion.div>

            <h1 className="text-xl font-medium tracking-tight mb-2">
              Verify your email
            </h1>
            <p className="text-sm text-muted-foreground">
              We need to verify <span className="font-medium text-foreground">{email}</span>
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.4, delay: 0.05, ease: [0.25, 0.1, 0.25, 1] }}
            className="space-y-4"
          >
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-destructive text-center"
              >
                {error}
              </motion.p>
            )}

            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={handleSendCode}
              loading={isSending}
              disabled={resendCooldown > 0}
            >
              {resendCooldown > 0
                ? `Wait ${resendCooldown}s to send again`
                : "Send verification code"}
            </Button>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // After code sent: Show input form
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <motion.div
        className="w-full max-w-[360px] mx-auto px-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <motion.div
          initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-center mb-8"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              duration: 0.3,
              delay: 0.05,
              ease: [0.25, 0.1, 0.25, 1],
            }}
            className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6"
          >
            <EnvelopeSimpleIcon className="w-6 h-6 text-primary" weight="fill" />
          </motion.div>

          <h1 className="text-xl font-medium tracking-tight mb-2">
            Check your email
          </h1>
          <p className="text-sm text-muted-foreground">
            We sent a code to <span className="font-medium text-foreground">{email}</span>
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
            <Label
              htmlFor="code"
              className="text-xs font-medium text-muted-foreground"
            >
              Verification code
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
              The code expires in 15 minutes
            </p>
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
            disabled={code.length < 8}
          >
            Verify email
          </Button>

          <div className="text-center">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleSendCode}
              disabled={isSending || resendCooldown > 0}
              className="text-muted-foreground"
            >
              {resendCooldown > 0
                ? `Resend code in ${resendCooldown}s`
                : "Resend code"}
            </Button>
          </div>
        </motion.form>
      </motion.div>
    </div>
  );
}
