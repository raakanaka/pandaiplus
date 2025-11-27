import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { useAction } from "convex/react";
import { api } from "@convex/_generated/api";

type PlanData = {
  name: string;
  description: string;
  limits: {
    members: number;
    activeTests: number;
    concurrentParticipants: number;
    results: number;
    aiQuestionGeneration: number;
    aiTranslation: number;
    aiOptions: number;
    aiAnalysis: number;
  };
  pricing: {
    monthly: number;
    yearly: number;
  };
};

type BillingPeriod = "monthly" | "yearly";

interface UpgradePlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: PlanData | null;
  planKey: string;
  billingPeriod: BillingPeriod;
}

type Step = "confirm" | "redirecting" | "error";

export function UpgradePlanDialog({
  open,
  onOpenChange,
  plan,
  planKey,
  billingPeriod,
}: UpgradePlanDialogProps) {
  const [step, setStep] = useState<Step>("confirm");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createCheckoutSession = useAction(api.organizer.subscription.createCheckoutSession);

  useEffect(() => {
    if (open) {
      setStep("confirm");
      setError(null);
    }
  }, [open]);

  if (!plan) return null;

  const price = billingPeriod === "monthly"
    ? plan.pricing.monthly
    : Math.round((plan.pricing.yearly / 12) * 100) / 100;

  const totalPrice = billingPeriod === "yearly" ? plan.pricing.yearly : plan.pricing.monthly;

  const handleCheckout = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      // Get the product key based on plan and billing period
      const productKey = `${planKey}${billingPeriod.charAt(0).toUpperCase()}${billingPeriod.slice(1)}` as
        | "proMonthly"
        | "proYearly"
        | "maxMonthly"
        | "maxYearly";

      // Create the checkout session
      const result = await createCheckoutSession({
        productKey,
        successUrl: `${window.location.origin}/app/settings?tab=billing&checkout=success`,
      });

      // Redirect to Polar checkout
      if (result.checkoutUrl) {
        setStep("redirecting");
        window.location.href = result.checkoutUrl;
      }
    } catch (err) {
      console.error("Checkout error:", err);
      // Convert technical errors to user-friendly messages
      setError(getUserFriendlyError(err));
      setStep("error");
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Convert technical error messages to user-friendly ones
   */
  function getUserFriendlyError(err: unknown): string {
    const errorMessage = err instanceof Error ? err.message : String(err);

    // Check for common error patterns and provide friendly messages
    console.log(errorMessage)
    if (errorMessage.includes("Product not found")) {
      return "Payment service is currently being configured. Please try again later or contact support.";
    }

    if (errorMessage.includes("Not authenticated")) {
      return "Please sign in to continue with the upgrade.";
    }

    if (errorMessage.includes("User not found")) {
      return "There was an issue with your account. Please try signing out and back in.";
    }

    if (errorMessage.includes("network") || errorMessage.includes("fetch")) {
      return "Unable to connect to the payment service. Please check your internet connection and try again.";
    }

    // Default fallback message
    return "Something went wrong while processing your request. Please try again or contact support if the issue persists.";
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {step === "confirm" && (
          <ConfirmStep
            plan={plan}
            planKey={planKey}
            price={price}
            billingPeriod={billingPeriod}
            totalPrice={totalPrice}
            isProcessing={isProcessing}
            onCheckout={handleCheckout}
            onCancel={() => onOpenChange(false)}
          />
        )}

        {step === "redirecting" && (
          <RedirectingStep plan={plan} />
        )}

        {step === "error" && (
          <ErrorStep
            error={error}
            onRetry={() => setStep("confirm")}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ConfirmStep({
  plan,
  planKey,
  price,
  billingPeriod,
  totalPrice,
  isProcessing,
  onCheckout,
  onCancel,
}: {
  plan: PlanData;
  planKey: string;
  price: number;
  billingPeriod: BillingPeriod;
  totalPrice: number;
  isProcessing: boolean;
  onCheckout: () => void;
  onCancel: () => void;
}) {
  const features = [
    { label: "Team members", value: plan.limits.members },
    { label: "Active tests", value: plan.limits.activeTests },
    { label: "Concurrent participants", value: plan.limits.concurrentParticipants.toLocaleString() },
    { label: "Results per month", value: plan.limits.results.toLocaleString() },
    { label: "AI generations per month", value: plan.limits.aiQuestionGeneration.toLocaleString() },
    { label: "Translations per month", value: plan.limits.aiTranslation },
  ];

  return (
    <>
      <DialogHeader>
        <div className="flex items-center gap-3">
          <div className={cn(
            "size-10 rounded-xl flex items-center justify-center",
            planKey === "pro"
              ? "bg-blue-500/10 text-blue-600"
              : "bg-violet-500/10 text-violet-600"
          )}>
            <SparkleIcon className="size-5" weight="fill" />
          </div>
          <div>
            <DialogTitle>Upgrade to {plan.name}</DialogTitle>
            <DialogDescription>{plan.description}</DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <div className="space-y-4">
        {/* Plan features */}
        <div className="rounded-lg border p-4">
          <div className="space-y-2">
            {features.map((feature, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{feature.label}</span>
                <span className="font-medium tabular-nums">{feature.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing */}
        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-2xl font-semibold">${price}</span>
            <span className="text-muted-foreground">/month</span>
          </div>
          {billingPeriod === "yearly" && (
            <div className="text-right">
              <Badge variant="success">Save 17%</Badge>
              <p className="text-xs text-muted-foreground mt-1">
                ${totalPrice} billed yearly
              </p>
            </div>
          )}
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onCancel} disabled={isProcessing}>
          Cancel
        </Button>
        <Button onClick={onCheckout} loading={isProcessing} loadingText="Preparing checkout...">
          Continue to Checkout
          <ArrowSquareOutIcon />
        </Button>
      </DialogFooter>
    </>
  );
}

function RedirectingStep({ plan }: { plan: PlanData }) {
  return (
    <div className="flex flex-col items-center text-center py-8">
      {/* Loading spinner */}
      <div className="relative mb-6">
        <div className="size-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
      </div>

      <DialogHeader>
        <DialogTitle>Redirecting to checkout...</DialogTitle>
        <DialogDescription>
          You&apos;ll be redirected to our secure payment provider to complete your {plan.name} subscription.
        </DialogDescription>
      </DialogHeader>
    </div>
  );
}

function ErrorStep({
  error,
  onRetry,
  onClose,
}: {
  error: string | null;
  onRetry: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-destructive">Something went wrong</DialogTitle>
        <DialogDescription>
          {error || "Failed to create checkout session. Please try again."}
        </DialogDescription>
      </DialogHeader>

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={onRetry}>
          Try Again
          <ArrowRightIcon />
        </Button>
      </DialogFooter>
    </>
  );
}
