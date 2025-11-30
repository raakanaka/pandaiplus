
import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { useQuery } from "convex-helpers/react/cache";
import { useAction, useQuery as useConvexQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { ListBulletsIcon } from "@phosphor-icons/react/dist/csr/ListBullets";
import { ClipboardTextIcon } from "@phosphor-icons/react/dist/csr/ClipboardText";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import { RocketIcon } from "@phosphor-icons/react/dist/csr/Rocket";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { InfoIcon } from "@phosphor-icons/react/dist/csr/Info";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { UsersFourIcon } from "@phosphor-icons/react/dist/csr/UsersFour";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { ArrowsClockwiseIcon } from "@phosphor-icons/react/dist/csr/ArrowsClockwise";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { cn } from "@/lib/utils";
import { UpgradePlanDialog } from "@/components/shared/upgrade-plan-dialog";
import { useSearch } from "@tanstack/react-router";

interface BillingSettingsProps {
  organizationId: Id<"organization">;
}

// =============================================================================
// Helper Components
// =============================================================================

/**
 * Formats time until reset in human-readable form
 */
function formatTimeUntilReset(resetDate: Date): string {
  const now = new Date();
  const diff = resetDate.getTime() - now.getTime();

  if (diff <= 0) return "Resetting soon...";

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  if (days > 1) return `${days} days`;
  if (days === 1) return "tomorrow";
  if (hours > 1) return `${hours} hours`;
  return "less than an hour";
}

/**
 * Reset countdown display component
 */
function ResetCountdown({
  resetDate,
  variant = "inline",
}: {
  resetDate: Date;
  variant?: "inline" | "prominent";
}) {
  const timeUntil = formatTimeUntilReset(resetDate);
  const formattedDate = resetDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  if (variant === "prominent") {
    return (
      <div className="flex items-center gap-2 text-sm">
        <CalendarIcon className="size-4 text-muted-foreground" />
        <span>
          Resets in <span className="font-medium text-foreground">{timeUntil}</span>
        </span>
        <span className="text-muted-foreground">({formattedDate})</span>
      </div>
    );
  }

  return (
    <Badge variant="outline" className="gap-1.5 text-xs font-normal">
      <ArrowsClockwiseIcon className="size-3" />
      Resets {formattedDate}
    </Badge>
  );
}


/**
 * Section wrapper for usage groups
 */
function UsageSection({
  title,
  description,
  variant,
  resetDate,
  children,
}: {
  title: string;
  description: string;
  variant: "monthly" | "realtime";
  resetDate?: Date;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold flex items-center gap-2">
            {variant === "monthly" ? (
              <ArrowsClockwiseIcon className="size-4 text-blue-600" />
            ) : (
              <LightningIcon className="size-4 text-muted-foreground" />
            )}
            {title}
          </h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {variant === "monthly" && resetDate && (
          <ResetCountdown resetDate={resetDate} variant="inline" />
        )}
        {variant === "realtime" && (
          <Badge variant="secondary" className="text-xs font-normal">
            Real-time
          </Badge>
        )}
      </div>
      {children}
    </div>
  );
}

// Help text for each usage type
const USAGE_HELP_TEXT: Record<string, string> = {
  aiQuestionGeneration:
    "Generate new questions, refine existing ones, or create variations using AI. Each generation counts as one use.",
  aiTranslation:
    "Translate questions to other languages. Each translation batch counts as one use.",
  aiOptions:
    "Generate or regenerate answer options for multiple-choice questions.",
  aiAnalysis:
    "Automated analysis and insights for test results. Available on Pro and Max plans.",
  results:
    "Total test results you can collect per month across all your tests.",
  members:
    "Number of people who can create and manage tests in your organization.",
  activeTests:
    "Number of tests that can be simultaneously live and accepting participants.",
  concurrentParticipants:
    "Total number of people who can be taking tests at the exact same time.",
};


type UsageItemProps = {
  usageKey: string;
  label: string;
  icon: React.ReactNode;
  current: number;
  limit: number;
  isRealtime?: boolean;
};

function UsageItem({
  usageKey,
  label,
  icon,
  current,
  limit,
  isRealtime = false,
}: UsageItemProps) {
  const isUnlimited = limit === -1;
  const percentage = isUnlimited ? 0 : Math.min((current / limit) * 100, 100);
  const isNearLimit = !isUnlimited && percentage >= 80;
  const isAtLimit = !isUnlimited && current >= limit;

  const helpText = USAGE_HELP_TEXT[usageKey] || "";

  return (
    <div className="group">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground/70 group-hover:text-foreground transition-colors">
            {icon}
          </span>
          <span className="text-sm font-medium">{label}</span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <InfoIcon className="size-3.5 text-muted-foreground/50 hover:text-muted-foreground transition-colors" />
              </TooltipTrigger>
              <TooltipContent className="max-w-[280px]">
                <div className="space-y-2">
                  <p className="text-sm">{helpText}</p>
                  {isRealtime && (
                    <p className="text-xs text-muted-foreground">
                      This is a real-time limit and does not reset monthly.
                    </p>
                  )}
                  {!isRealtime && (
                    <p className="text-xs text-muted-foreground">
                      This limit resets at the start of each billing cycle.
                    </p>
                  )}
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <span
          className={cn(
            "text-xs font-mono font-medium",
            isAtLimit
              ? "text-destructive"
              : isNearLimit
                ? "text-amber-500"
                : "text-muted-foreground"
          )}
        >
          {current}{" "}
          <span className="text-muted-foreground/50">/</span>{" "}
          {isUnlimited ? "\u221E" : limit}
        </span>
      </div>
      {!isUnlimited && (
        <Progress
          value={percentage}
          className={cn(
            "h-1.5 bg-secondary/50",
            isAtLimit && "[&>div]:bg-destructive",
            isNearLimit && !isAtLimit && "[&>div]:bg-amber-500"
          )}
        />
      )}
    </div>
  );
}

function PlanBadge({ plan }: { plan: string }) {
  const variants: Record<string, { label: string; className: string }> = {
    free: {
      label: "Free",
      className: "bg-secondary text-secondary-foreground border-transparent",
    },
    pro: {
      label: "Pro",
      className: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    },
    max: {
      label: "Max",
      className: "bg-purple-500/10 text-purple-600 border-purple-500/20",
    },
  };

  const variant = variants[plan] || variants.free;

  return (
    <Badge
      variant="outline"
      className={cn("font-semibold px-2.5 py-0.5", variant.className)}
    >
      {variant.label}
    </Badge>
  );
}

// =============================================================================
// Main Component
// =============================================================================

export const BillingSettings = ({
  organizationId: _organizationId,
}: BillingSettingsProps) => {
  const billingInfo = useQuery(api.organizer.billing.getBillingInfo);
  const availablePlans = useQuery(api.organizer.billing.getAvailablePlans);
  const subscription = useConvexQuery(api.organizer.subscription.getCurrentSubscription);
  const createCustomerPortalSession = useAction(api.organizer.subscription.createCustomerPortalSession);

  const [isOpeningPortal, setIsOpeningPortal] = useState(false);
  const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false);

  // Check for checkout success from URL params
  const search = useSearch({ strict: false }) as { checkout?: string };
  useEffect(() => {
    if (search.checkout === "success") {
      setShowCheckoutSuccess(true);
      // Clear the URL param
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [search.checkout]);

  const handleOpenCustomerPortal = async () => {
    setIsOpeningPortal(true);
    try {
      const url = await createCustomerPortalSession();
      if (url) {
        window.open(url, "_blank");
      }
    } catch (err) {
      console.error("Failed to open customer portal:", err);
    } finally {
      setIsOpeningPortal(false);
    }
  };

  if (!billingInfo || !availablePlans) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  const resetDate = new Date(billingInfo.resetsAt);

  const scrollToPlans = () => {
    document.getElementById("plans-section")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Checkout Success Alert */}
      {showCheckoutSuccess && (
        <Alert className="border-green-500/50 bg-green-500/10">
          <CheckIcon className="size-4 text-green-600" weight="bold" />
          <AlertTitle className="text-green-600">Payment Successful!</AlertTitle>
          <AlertDescription>
            Thank you for upgrading! Your new plan is now active and all features are available.
          </AlertDescription>
        </Alert>
      )}

      {/* Header Section */}
      <Item variant="outline">
        <ItemContent>
          <ItemTitle className="text-base flex items-center gap-2">
            Current Plan <PlanBadge plan={billingInfo.plan} />
            {subscription?.cancelAtPeriodEnd && (
              <Badge variant="outline" className="text-amber-600 border-amber-500/30">
                Cancels at period end
              </Badge>
            )}
          </ItemTitle>
          <ItemDescription>
            <ResetCountdown resetDate={resetDate} variant="prominent" />
          </ItemDescription>
        </ItemContent>
        <ItemActions className="flex gap-2">
          {billingInfo.plan !== "free" && subscription && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleOpenCustomerPortal}
              loading={isOpeningPortal}
              loadingText="Opening..."
            >
              Manage Subscription
              <ArrowSquareOutIcon />
            </Button>
          )}
          {billingInfo.plan === "free" && (
            <Button size="sm" variant="outline" onClick={scrollToPlans}>
              Explore Plans
            </Button>
          )}
        </ItemActions>
      </Item>


      {/* Account Limits Section */}
      <UsageSection
        title="Account Limits"
        description="Current usage across your organization"
        variant="realtime"
      >
        <Card>
          <CardContent className="pt-6 space-y-5">
            <UsageItem
              usageKey="results"
              label="Results this month"
              icon={<ChartBarIcon className="size-4" />}
              current={billingInfo.usage.results.current}
              limit={billingInfo.usage.results.limit}
            />
            <UsageItem
              usageKey="members"
              label="Team Members"
              icon={<UsersIcon className="size-4" />}
              current={billingInfo.usage.members.current}
              limit={billingInfo.usage.members.limit}
              isRealtime
            />
            <UsageItem
              usageKey="activeTests"
              label="Active Tests"
              icon={<ClipboardTextIcon className="size-4" />}
              current={billingInfo.usage.activeTests.current}
              limit={billingInfo.usage.activeTests.limit}
              isRealtime
            />
            <UsageItem
              usageKey="concurrentParticipants"
              label="Concurrent Participants"
              icon={<UsersFourIcon className="size-4" />}
              current={billingInfo.usage.concurrentParticipants.current}
              limit={billingInfo.usage.concurrentParticipants.limit}
              isRealtime
            />
          </CardContent>
        </Card>
      </UsageSection>

      {/* AI Credits Section */}
      <UsageSection
        title="AI Credits"
        description="AI-powered features that reset each billing cycle"
        variant="monthly"
        resetDate={resetDate}
      >
        <Card>
          <CardContent className="pt-6 space-y-5">
            <UsageItem
              usageKey="aiQuestionGeneration"
              label="Question Generation"
              icon={<LightningIcon className="size-4" />}
              current={billingInfo.usage.aiQuestionGeneration.current}
              limit={billingInfo.usage.aiQuestionGeneration.limit}
            />
            <UsageItem
              usageKey="aiTranslation"
              label="Translation"
              icon={<TranslateIcon className="size-4" />}
              current={billingInfo.usage.aiTranslation.current}
              limit={billingInfo.usage.aiTranslation.limit}
            />
            <UsageItem
              usageKey="aiOptions"
              label="Options Generation"
              icon={<ListBulletsIcon className="size-4" />}
              current={billingInfo.usage.aiOptions.current}
              limit={billingInfo.usage.aiOptions.limit}
            />
            {billingInfo.plan !== "free" && (
              <UsageItem
                usageKey="aiAnalysis"
                label="AI Analysis"
                icon={<RocketIcon className="size-4" />}
                current={billingInfo.usage.aiAnalysis.current}
                limit={billingInfo.usage.aiAnalysis.limit}
              />
            )}
          </CardContent>
        </Card>
      </UsageSection>

      {/* Available Plans */}
      <PlansSection
        availablePlans={availablePlans}
        currentPlan={billingInfo.plan}
        currentBillingPeriod={subscription?.billingPeriod}
        hasSubscription={!!subscription}
        onManageSubscription={handleOpenCustomerPortal}
        isManaging={isOpeningPortal}
      />
    </div>
  );
};

// =============================================================================
// Plans Section
// =============================================================================

function PlansSection({
  availablePlans,
  currentPlan,
  currentBillingPeriod,
  hasSubscription,
  onManageSubscription,
  isManaging,
}: {
  availablePlans: NonNullable<ReturnType<typeof useQuery<typeof api.organizer.billing.getAvailablePlans>>>;
  currentPlan: string;
  currentBillingPeriod?: "monthly" | "yearly";
  hasSubscription: boolean;
  onManageSubscription: () => void;
  isManaging: boolean;
}) {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{
    key: string;
    plan: (typeof availablePlans)[keyof typeof availablePlans];
  } | null>(null);

  const handleUpgradeClick = (key: string, plan: (typeof availablePlans)[keyof typeof availablePlans]) => {
    setSelectedPlan({ key, plan });
    setUpgradeDialogOpen(true);
  };

  // Plan tier for comparison: max > pro > free
  const planTier: Record<string, number> = { free: 0, pro: 1, max: 2 };
  const currentTier = planTier[currentPlan] ?? 0;

  return (
    <div id="plans-section">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Explore Plans</h3>
        <div className="flex items-center gap-1 p-1 bg-secondary/50 rounded-lg">
          <button
            onClick={() => setBillingPeriod("monthly")}
            className={cn(
              "px-3 py-1.5 text-sm font-medium rounded-md transition-all",
              billingPeriod === "monthly"
                ? "bg-background shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingPeriod("yearly")}
            className={cn(
              "px-3 py-1.5 text-sm font-medium rounded-md transition-all flex items-center gap-1.5",
              billingPeriod === "yearly"
                ? "bg-background shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Yearly
            <Badge
              variant="secondary"
              className="text-[10px] px-1.5 py-0 bg-green-500/10 text-green-600 border-green-500/20"
            >
              Save 17%
            </Badge>
          </button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {Object.entries(availablePlans).map(
          ([key, plan]: [string, (typeof availablePlans)[keyof typeof availablePlans]]) => {
            // Check if this is the exact current plan (same tier AND same billing period)
            const isSamePlanTier = currentPlan === key;
            const isSameBillingPeriod = currentBillingPeriod === billingPeriod;
            const isCurrent = isSamePlanTier && (currentPlan === "free" || isSameBillingPeriod);

            const price =
              billingPeriod === "monthly"
                ? plan.pricing.monthly
                : Math.round((plan.pricing.yearly / 12) * 100) / 100;
            const isFreePlan = key === "free";
            const targetTier = planTier[key] ?? 0;

            // Determine if this is an upgrade (higher tier, or same tier with yearly billing)
            const isHigherTier = targetTier > currentTier;
            const isSameTierYearlyUpgrade = targetTier === currentTier && currentBillingPeriod === "monthly" && billingPeriod === "yearly";
            const isUpgrade = isHigherTier || isSameTierYearlyUpgrade;

            // Determine button state and text
            const getButtonConfig = () => {
              if (isCurrent) {
                return { text: "Current Plan", disabled: true, variant: "outline" as const };
              }

              // If user has a subscription, direct them to manage it via Polar portal
              if (hasSubscription) {
                // Determine the appropriate button text
                let buttonText = "Manage Subscription";
                if (isUpgrade) {
                  buttonText = "Upgrade Plan";
                } else if (isSamePlanTier && !isSameBillingPeriod) {
                  // Same plan tier but different billing period (yearly -> monthly)
                  buttonText = "Switch to Monthly";
                } else if (targetTier < currentTier) {
                  buttonText = "Downgrade";
                }

                return {
                  text: buttonText,
                  disabled: false,
                  variant: isUpgrade ? "default" as const : "outline" as const,
                  action: "manage" as const,
                };
              }

              // Free user - can only upgrade (not downgrade to free)
              if (isFreePlan) {
                return { text: "Free Plan", disabled: true, variant: "outline" as const };
              }

              return { text: "Upgrade", disabled: false, variant: "default" as const, action: "upgrade" };
            };

            const buttonConfig = getButtonConfig();

            const handleClick = () => {
              if (buttonConfig.action === "manage") {
                onManageSubscription();
              } else if (buttonConfig.action === "upgrade") {
                handleUpgradeClick(key, plan);
              }
            };

            return (
              <Card
                key={key}
                className={cn(
                  "transition-all duration-200",
                  isCurrent
                    ? "border-primary/50 bg-primary/5 shadow-sm"
                    : "hover:border-primary/20 hover:bg-accent/5"
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{plan.name}</CardTitle>
                    {isCurrent && (
                      <Badge
                        variant="secondary"
                        className="text-xs bg-background/50 backdrop-blur-sm"
                      >
                        Current
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="line-clamp-1 text-xs">
                    {plan.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <span className="text-2xl font-bold">
                      {isFreePlan ? "Free" : `$${price}`}
                    </span>
                    {!isFreePlan && (
                      <span className="text-muted-foreground text-sm">/mo</span>
                    )}
                    {!isFreePlan && billingPeriod === "yearly" && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Billed ${plan.pricing.yearly}/year
                      </div>
                    )}
                  </div>

                  <ul className="space-y-2 text-xs text-muted-foreground mb-4">
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon className="size-3.5 text-primary" />
                      {plan.limits.members} team member{plan.limits.members !== 1 && "s"}
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon className="size-3.5 text-primary" />
                      {plan.limits.activeTests} active tests
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon className="size-3.5 text-primary" />
                      {plan.limits.concurrentParticipants.toLocaleString()} concurrent participants
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon className="size-3.5 text-primary" />
                      {plan.limits.results.toLocaleString()} results/mo
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon className="size-3.5 text-primary" />
                      {plan.limits.aiQuestionGeneration.toLocaleString()} AI generations/mo
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon className="size-3.5 text-primary" />
                      {plan.limits.aiTranslation} translations/mo
                    </li>
                  </ul>

                  <Button
                    variant={buttonConfig.variant}
                    size="sm"
                    className="w-full"
                    disabled={buttonConfig.disabled || (buttonConfig.action === "manage" && isManaging)}
                    onClick={handleClick}
                    loading={buttonConfig.action === "manage" && isManaging}
                    loadingText="Opening..."
                  >
                    {buttonConfig.text}
                  </Button>
                </CardContent>
              </Card>
            );
          }
        )}
      </div>

      {/* Upgrade Dialog - only for new subscriptions */}
      <UpgradePlanDialog
        open={upgradeDialogOpen}
        onOpenChange={setUpgradeDialogOpen}
        plan={selectedPlan?.plan ?? null}
        planKey={selectedPlan?.key ?? ""}
        billingPeriod={billingPeriod}
      />
    </div>
  );
}
