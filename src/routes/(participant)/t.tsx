import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { getSeoMeta } from "@/lib/seo";
import { motion } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { ExamIcon } from "@phosphor-icons/react/dist/csr/Exam";
import { useConvex } from "convex/react";
import { api } from "@convex/_generated/api";

export const Route = createFileRoute("/(participant)/t")({
  component: JoinTestPage,
  head: () => getSeoMeta({
    title: "Join Test - Evaly",
    description: "Enter your test code to start your assessment.",
    path: "/t",
  }),
});

function JoinTestPage() {
  const navigate = useNavigate();
  const convex = useConvex();
  const [testCode, setTestCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testCode.trim()) return;

    setError(null);
    setIsLoading(true);

    try {
      const test = await convex.query(api.participant.test.getById, {
        id: testCode.trim(),
      });

      if (!test) {
        setError("Test not found. Please check the code and try again.");
        setIsLoading(false);
        return;
      }

      navigate({ to: `/s/${testCode.trim()}` });
    } catch {
      setError("Test not found. Please check the code and try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="p-6">
        <Link to="/" className="inline-flex items-center gap-2 text-foreground hover:opacity-80 transition-opacity">
          <span className="font-semibold">Evaly</span>
        </Link>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-6 pb-20">
        <div className="w-full max-w-sm">
          {/* Icon */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="flex justify-center mb-8"
          >
            <div className="w-14 h-14 rounded-2xl bg-foreground flex items-center justify-center">
              <ExamIcon className="w-7 h-7 text-background" weight="fill" />
            </div>
          </motion.div>

          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.4, delay: 0.05, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-center mb-8"
          >
            <h1 className="text-xl font-medium tracking-tight mb-2">
              Join a test
            </h1>
            <p className="text-sm text-muted-foreground">
              Enter the test code provided by your instructor
            </p>
          </motion.div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="testCode" className="text-xs font-medium text-muted-foreground">
                Test code
              </Label>
              <Input
                id="testCode"
                type="text"
                placeholder="Enter test code"
                value={testCode}
                onChange={(e) => {
                  setTestCode(e.target.value.toUpperCase());
                  setError(null);
                }}
                required
                autoComplete="off"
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
              disabled={!testCode.trim()}
            >
              Continue
              <ArrowRightIcon className="w-4 h-4 ml-1" />
            </Button>
          </motion.form>

          {/* Helper text */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="mt-8 text-center text-[11px] text-muted-foreground/60 leading-relaxed"
          >
            Don't have a code? Ask your instructor or organization for the test link.
          </motion.p>

          {/* Create test CTA */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="mt-8 pt-6 border-t border-border/50 text-center"
          >
            <p className="text-sm text-muted-foreground mb-3">
              Want to create your own tests?
            </p>
            <Link to="/register">
              <Button variant="outline" size="sm">
                Get started free
                <ArrowRightIcon className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
