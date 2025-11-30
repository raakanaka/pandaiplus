import { createFileRoute, Link, useSearch, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { Authenticated } from "convex/react";
import { z } from "zod";
import { getSeoMeta } from "@/lib/seo";
import { motion } from "motion/react";
import { parseError } from "@/lib/utils";

const searchSchema = z.object({
  callbackUrl: z.string().optional(),
  email: z.string().optional(),
});

export const Route = createFileRoute("/(auth)/register")({
  component: RegisterPage,
  validateSearch: searchSchema,
  head: () => getSeoMeta({
    title: "Create Account - Evaly",
    description: "Create your free Evaly account to start creating online tests and assessments.",
    path: "/register",
  }),
});

function RegisterPage() {
  const { callbackUrl, email } = useSearch({ from: "/(auth)/register" });

  return (
    <>
      <Authenticated>
        <AuthenticatedRedirect callbackUrl={callbackUrl} />
      </Authenticated>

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
            <h1 className="text-xl font-medium tracking-tight mb-2">
              Create your account
            </h1>
            <p className="text-sm text-muted-foreground">
              Get started with Evaly for free
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.4, delay: 0.05, ease: [0.25, 0.1, 0.25, 1] }}
            className="space-y-4"
          >
            <GoogleLogin callbackUrl={callbackUrl} />

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border/60" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-background px-3 text-[11px] uppercase tracking-wider text-muted-foreground/60">
                  or
                </span>
              </div>
            </div>

            <EmailPasswordForm callbackUrl={callbackUrl} defaultEmail={email} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-8 text-center"
          >
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                to="/login"
                search={{ callbackUrl }}
                className="text-foreground font-medium hover:underline underline-offset-4"
              >
                Sign in
              </Link>
            </p>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="mt-8 text-center text-[11px] text-muted-foreground/60 leading-relaxed"
          >
            By creating an account, you agree to our{" "}
            <Link to="/terms" className="underline underline-offset-2 hover:text-muted-foreground">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="underline underline-offset-2 hover:text-muted-foreground">
              Privacy Policy
            </Link>
          </motion.p>
        </motion.div>
      </div>
    </>
  );
}

function AuthenticatedRedirect({ callbackUrl }: { callbackUrl?: string }) {
  const navigate = useNavigate();

  useEffect(() => {
    const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password', '/choose'];
    const isAuthRoute = callbackUrl && authRoutes.some(route => callbackUrl.startsWith(route));
    const destination = isAuthRoute ? "/choose" : (callbackUrl || "/choose");
    navigate({ to: destination, replace: true });
  }, [callbackUrl, navigate]);

  return null;
}

const GoogleIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    className="w-4 h-4"
  >
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

function GoogleLogin({ callbackUrl }: { callbackUrl?: string }) {
  const { signIn } = useAuthActions();
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async () => {
    setIsLoading(true);
    const redirectTo = callbackUrl || "/choose";
    await signIn("google", { redirectTo });
    setIsLoading(false);
  };

  return (
    <Button
      variant="outline"
      size="lg"
      type="button"
      className="w-full"
      onClick={handleSignIn}
      loading={isLoading}
    >
      <GoogleIcon />
      Continue with Google
    </Button>
  );
}

function EmailPasswordForm({ callbackUrl, defaultEmail }: { callbackUrl?: string; defaultEmail?: string }) {
  const { signIn } = useAuthActions();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(defaultEmail || "");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("flow", "signUp");

      await signIn("password", formData);

      // Redirect after successful sign up
      const destination = callbackUrl || "/choose";
      navigate({ to: destination, replace: true });
    } catch (err) {
      const parsed = parseError(err, "Failed to create account");
      setError(parsed.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name" className="text-xs font-medium text-muted-foreground">
          Full name
        </Label>
        <Input
          id="name"
          type="text"
          placeholder="John Doe"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoComplete="name"
        />
      </div>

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

      <div className="space-y-2">
        <Label htmlFor="password" className="text-xs font-medium text-muted-foreground">
          Password
        </Label>
        <Input
          id="password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
          minLength={8}
        />
        <p className="text-[11px] text-muted-foreground/60">
          Must be at least 8 characters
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
      >
        Create account
      </Button>
    </form>
  );
}
