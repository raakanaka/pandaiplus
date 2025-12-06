import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useConvexAuth, useQuery } from "convex/react";
import { useEffect } from "react";
import { getSeoMeta } from "@/lib/seo";
import { motion } from "motion/react";
import { PencilLineIcon } from "@phosphor-icons/react/dist/csr/PencilLine";
import { StudentIcon } from "@phosphor-icons/react/dist/csr/Student";
import LoadingScreen from "@/components/shared/loading-screen";
import { api } from "@convex/_generated/api";

export const Route = createFileRoute("/(auth)/choose")({
  component: ChoosePage,
  head: () => getSeoMeta({
    title: "Get Started - Evaly",
    description: "Choose how you want to use Evaly.",
    path: "/choose",
  }),
});

function ChoosePage() {
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const navigate = useNavigate();
  const verificationStatus = useQuery(api.emailVerification.getVerificationStatus);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate({ to: "/login", replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Redirect to verify-email if email not verified
  useEffect(() => {
    if (verificationStatus && !verificationStatus.isVerified) {
      navigate({ to: "/verify-email", replace: true });
    }
  }, [verificationStatus, navigate]);

  if (authLoading || !isAuthenticated || verificationStatus === undefined) {
    return <LoadingScreen />
  }

  // Still loading or not verified - show loading
  if (verificationStatus === null || !verificationStatus.isVerified) {
    return <LoadingScreen />
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <motion.div
        className="w-full max-w-[550px] mx-auto px-6"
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
            What brings you here?
          </h1>
          <p className="text-sm text-muted-foreground">
            Choose how you'd like to continue
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.4, delay: 0.05, ease: [0.25, 0.1, 0.25, 1] }}
          className="space-y-3"
        >
          <Link to="/app" className="block">
            <div className="group relative p-4 rounded-lg border border-border/60 hover:border-border hover:bg-muted/30 transition-all cursor-pointer">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0 group-hover:bg-muted/80 transition-colors">
                  <PencilLineIcon className="w-5 h-5 text-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-medium text-foreground mb-1">
                    Create tests
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Build assessments, manage questions, and review results
                  </p>
                </div>
              </div>
            </div>
          </Link>

          <Link to="/t" className="block">
            <div className="group relative p-4 rounded-lg border border-border/60 hover:border-border hover:bg-muted/30 transition-all cursor-pointer">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0 group-hover:bg-muted/80 transition-colors">
                  <StudentIcon className="w-5 h-5 text-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-medium text-foreground mb-1">
                    Take a test
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Enter your test code and start your assessment
                  </p>
                </div>
              </div>
            </div>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
