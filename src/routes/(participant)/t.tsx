import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { getSeoMeta } from "@/lib/seo";
import { motion } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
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
      // Validate the test code exists
      const test = await convex.query(api.participant.test.getById, {
        id: testCode.trim(),
      });

      if (!test) {
        setError("Test not found. Please check the code and try again.");
        setIsLoading(false);
        return;
      }

      // Navigate to the test page
      navigate({ to: `/s/${testCode.trim()}` });
    } catch {
      setError("Test not found. Please check the code and try again.");
      setIsLoading(false);
    }
  };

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
          <h1 className="text-xl font-medium tracking-tight mb-2">
            Join a test
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter the test code provided by your instructor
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
            <Label htmlFor="testCode" className="text-xs font-medium text-muted-foreground">
              Test code
            </Label>
            <Input
              id="testCode"
              type="text"
              placeholder="Enter test code"
              value={testCode}
              onChange={(e) => {
                setTestCode(e.target.value);
                setError(null);
              }}
              required
              autoComplete="off"
              autoFocus
              className="text-center text-lg tracking-widest font-mono"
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

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mt-8 text-center text-[11px] text-muted-foreground/60 leading-relaxed"
        >
          Don't have a code? Ask your instructor or organization for the test link.
        </motion.p>
      </motion.div>
    </div>
  );
}
