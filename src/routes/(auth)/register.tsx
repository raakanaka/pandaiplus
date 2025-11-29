import { createFileRoute, Link, useSearch, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { useAuthActions } from "@convex-dev/auth/react";
import { Authenticated } from "convex/react";
import { z } from "zod";
import { getSeoMeta } from "@/lib/seo";

const searchSchema = z.object({
  callbackUrl: z.string().optional(),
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
  const { callbackUrl } = useSearch({ from: "/(auth)/register" });

  return (
    <>
      {/* Redirect if already authenticated */}
      <Authenticated>
        <AuthenticatedRedirect callbackUrl={callbackUrl} />
      </Authenticated>

      <div className="flex flex-row min-h-screen">
        <div className="flex-1 min-h-screen flex flex-col items-center justify-center container">
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <Link to="/" className="inline-block mb-6">
                <img src="/images/logo.svg" alt="Evaly" className="h-8 dark:invert" />
              </Link>
              <h1 className="text-2xl font-semibold tracking-tight">Create an account</h1>
              <p className="text-muted-foreground mt-1.5">
                Get started with Evaly for free
              </p>
            </div>

            <div className="space-y-4">
              <GoogleLogin callbackUrl={callbackUrl} />

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>

              <EmailPasswordForm callbackUrl={callbackUrl} />
            </div>

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">Already have an account? </span>
              <Link
                to="/login"
                search={{ callbackUrl }}
                className="text-primary hover:underline font-medium"
              >
                Sign in
              </Link>
            </div>

            <p className="mt-6 text-center text-xs text-muted-foreground">
              By creating an account, you agree to our{" "}
              <Link to="/terms" className="underline hover:text-foreground">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link to="/privacy" className="underline hover:text-foreground">
                Privacy Policy
              </Link>
            </p>
          </div>
        </div>

        <div className="flex-1 h-screen hidden lg:block bg-[url('/images/login-bg.webp')] bg-cover bg-center" />
      </div>
    </>
  );
}

function AuthenticatedRedirect({ callbackUrl }: { callbackUrl?: string }) {
  const navigate = useNavigate();

  useEffect(() => {
    // Don't redirect to auth routes, go to /app instead
    const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password'];
    const isAuthRoute = callbackUrl && authRoutes.some(route => callbackUrl.startsWith(route));
    const destination = isAuthRoute ? "/app" : (callbackUrl || "/app");
    navigate({ to: destination, replace: true });
  }, [callbackUrl, navigate]);

  return null;
}

const GoogleIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width="24"
    height="24"
    className="w-5 h-5"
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
    const redirectTo = callbackUrl || "/app";
    await signIn("google", { redirectTo });
    setIsLoading(false);
  };

  return (
    <Button
      variant="outline"
      type="button"
      size="lg"
      className="w-full gap-2 font-medium"
      onClick={handleSignIn}
      disabled={isLoading}
    >
      {isLoading ? (
        <CircleNotchIcon size={16} className="animate-spin" />
      ) : (
        <>
          <GoogleIcon />
          Continue with Google
        </>
      )}
    </Button>
  );
}

function EmailPasswordForm({ callbackUrl: _callbackUrl }: { callbackUrl?: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    // TODO: Implement password registration backend
    // For now, show a message that this feature is coming soon
    setTimeout(() => {
      setError("Email/password registration coming soon. Please use Google sign in.");
      setIsLoading(false);
    }, 500);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Full name</Label>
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
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          placeholder="Create a password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
          minLength={8}
        />
        <p className="text-xs text-muted-foreground">
          Must be at least 8 characters
        </p>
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
          "Create account"
        )}
      </Button>
    </form>
  );
}
