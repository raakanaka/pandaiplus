import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { CrownIcon } from "@phosphor-icons/react/dist/csr/Crown";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { cn } from "@/lib/utils";
import { UpgradePlanDialog } from "@/components/shared/upgrade-plan-dialog";
import { Skeleton } from "@/components/ui/skeleton";

interface BillingSettingsProps {
  organizationId: Id<"organization">;
}

// =============================================================================
// Helper Functions
// =============================================================================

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

// =============================================================================
// Usage Item Component
// =============================================================================

type UsageItemProps = {
  usageKey: string;
  label: string;
  icon: React.ReactNode;
  iconBgColor: string;
  iconColor: string;
  current: number;
  limit: number;
};

function UsageItem({
  usageKey,
  label,
  icon,
  iconBgColor,
  iconColor,
  current,
  limit,
}: UsageItemProps) {
  const isUnlimited = limit === -1;
  const percentage = isUnlimited ? 0 : Math.min((current / limit) * 100, 100);
  const isNearLimit = !isUnlimited && percentage >= 80;
  const isAtLimit = !isUnlimited && current >= limit;

  const helpText = USAGE_HELP_TEXT[usageKey] || "";

  return (
    <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/30 transition-colors group">
      <div className={cn("size-10 rounded-xl flex items-center justify-center shrink-0", iconBgColor)}>
        <span className={iconColor}>{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium">{label}</span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <InfoIcon className="size-3.5 text-muted-foreground/50 hover:text-muted-foreground transition-colors" />
              </TooltipTrigger>
              <TooltipContent className="max-w-[280px]">
                <p className="text-sm">{helpText}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        {!isUnlimited && (
          <Progress
            value={percentage}
            className={cn(
              "h-1.5 bg-secondary/50",
              isAtLimit && "[&>div]:bg-red-500",
              isNearLimit && !isAtLimit && "[&>div]:bg-amber-500"
            )}
          />
        )}
      </div>
      <div className="text-right">
        <span
          className={cn(
            "text-sm font-mono font-semibold tabular-nums",
            isAtLimit
              ? "text-red-500"
              : isNearLimit
                ? "text-amber-500"
                : "text-foreground"
          )}
        >
          {current}
        </span>
        <span className="text-sm text-muted-foreground">
          {" / "}
          {isUnlimited ? "∞" : limit}
        </span>
      </div>
    </div>
  );
}

// =============================================================================
// Plan Badge Component
// =============================================================================

function PlanBadge({ plan }: { plan: string }) {
  const variants: Record<string, { label: string; className: string; icon: React.ReactNode }> = {
    free: {
      label: "Free",
      className: "bg-secondary text-secondary-foreground",
      icon: null,
    },
    pro: {
      label: "Pro",
      className: "bg-blue-500/10 text-blue-600",
      icon: <SparkleIcon className="size-3" weight="fill" />,
    },
    max: {
      label: "Max",
      className: "bg-violet-500/10 text-violet-600",
      icon: <CrownIcon className="size-3" weight="fill" />,
    },
  };

  const variant = variants[plan] || variants.free;

  return (
    <Badge className={cn("font-semibold px-2.5 py-1 gap-1.5 rounded-full", variant.className)}>
      {variant.icon}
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
      <div className="space-y-6 max-w-4xl">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  const resetDate = new Date(billingInfo.resetsAt);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Current Plan Header */}
      <div className="rounded-2xl border  bg-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={cn(
              "size-12 rounded-xl flex items-center justify-center",
              billingInfo.plan === "max" ? "bg-violet-500/10" :
              billingInfo.plan === "pro" ? "bg-blue-500/10" : "bg-muted"
            )}>
              {billingInfo.plan === "max" ? (
                <CrownIcon className="size-6 text-violet-600" weight="fill" />
              ) : billingInfo.plan === "pro" ? (
                <SparkleIcon className="size-6 text-blue-600" weight="fill" />
              ) : (
                <CheckCircleIcon className="size-6 text-muted-foreground" weight="fill" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-lg font-medium">Current Plan</h2>
                <PlanBadge plan={billingInfo.plan} />
                {subscription?.cancelAtPeriodEnd && (
                  <Badge variant="outline" className="text-amber-600 border-amber-500/30 rounded-full">
                    Cancels soon
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarIcon className="size-4" />
                <span>Resets in {formatTimeUntilReset(resetDate)}</span>
                <span className="text-muted-foreground/50">•</span>
                <span>{resetDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {billingInfo.plan !== "free" && subscription && (
              <Button
                variant="outline"
                onClick={handleOpenCustomerPortal}
                loading={isOpeningPortal}
                loadingText="Opening..."
              >
                Manage Subscription
                <ArrowSquareOutIcon className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Usage Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Account Limits */}
        <div className="rounded-2xl border  bg-card overflow-hidden">
          <div className="p-4 border-b ">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <ChartBarIcon className="size-4 text-emerald-600" weight="fill" />
              </div>
              <div>
                <h3 className="text-sm font-medium">Account Limits</h3>
                <p className="text-xs text-muted-foreground">Current usage across your organization</p>
              </div>
            </div>
          </div>
          <div className="p-2">
            <UsageItem
              usageKey="results"
              label="Results this month"
              icon={<ChartBarIcon className="size-5" weight="fill" />}
              iconBgColor="bg-emerald-500/10"
              iconColor="text-emerald-600"
              current={billingInfo.usage.results.current}
              limit={billingInfo.usage.results.limit}
            />
            <UsageItem
              usageKey="members"
              label="Team Members"
              icon={<UsersIcon className="size-5" weight="fill" />}
              iconBgColor="bg-blue-500/10"
              iconColor="text-blue-600"
              current={billingInfo.usage.members.current}
              limit={billingInfo.usage.members.limit}
            />
            <UsageItem
              usageKey="activeTests"
              label="Active Tests"
              icon={<ClipboardTextIcon className="size-5" weight="fill" />}
              iconBgColor="bg-violet-500/10"
              iconColor="text-violet-600"
              current={billingInfo.usage.activeTests.current}
              limit={billingInfo.usage.activeTests.limit}
            />
            <UsageItem
              usageKey="concurrentParticipants"
              label="Concurrent Participants"
              icon={<UsersFourIcon className="size-5" weight="fill" />}
              iconBgColor="bg-amber-500/10"
              iconColor="text-amber-600"
              current={billingInfo.usage.concurrentParticipants.current}
              limit={billingInfo.usage.concurrentParticipants.limit}
            />
          </div>
        </div>

        {/* AI Credits */}
        <div className="rounded-2xl border  bg-card overflow-hidden">
          <div className="p-4 border-b ">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <LightningIcon className="size-4 text-primary" weight="fill" />
              </div>
              <div>
                <h3 className="text-sm font-medium">AI Credits</h3>
                <p className="text-xs text-muted-foreground">AI-powered features that reset monthly</p>
              </div>
            </div>
          </div>
          <div className="p-2">
            <UsageItem
              usageKey="aiQuestionGeneration"
              label="Question Generation"
              icon={<LightningIcon className="size-5" weight="fill" />}
              iconBgColor="bg-primary/10"
              iconColor="text-primary"
              current={billingInfo.usage.aiQuestionGeneration.current}
              limit={billingInfo.usage.aiQuestionGeneration.limit}
            />
            <UsageItem
              usageKey="aiTranslation"
              label="Translation"
              icon={<TranslateIcon className="size-5" weight="fill" />}
              iconBgColor="bg-cyan-500/10"
              iconColor="text-cyan-600"
              current={billingInfo.usage.aiTranslation.current}
              limit={billingInfo.usage.aiTranslation.limit}
            />
            <UsageItem
              usageKey="aiOptions"
              label="Options Generation"
              icon={<ListBulletsIcon className="size-5" weight="fill" />}
              iconBgColor="bg-pink-500/10"
              iconColor="text-pink-600"
              current={billingInfo.usage.aiOptions.current}
              limit={billingInfo.usage.aiOptions.limit}
            />
            {billingInfo.plan !== "free" && (
              <UsageItem
                usageKey="aiAnalysis"
                label="AI Analysis"
                icon={<RocketIcon className="size-5" weight="fill" />}
                iconBgColor="bg-orange-500/10"
                iconColor="text-orange-600"
                current={billingInfo.usage.aiAnalysis.current}
                limit={billingInfo.usage.aiAnalysis.limit}
              />
            )}
          </div>
        </div>
      </div>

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
    <div className="rounded-2xl border  bg-card overflow-hidden">
      <div className="p-4 border-b ">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-violet-500/10 flex items-center justify-center">
              <CrownIcon className="size-4 text-violet-600" weight="fill" />
            </div>
            <div>
              <h3 className="text-sm font-medium">Explore Plans</h3>
              <p className="text-xs text-muted-foreground">Choose the plan that fits your needs</p>
            </div>
          </div>
          <Tabs value={billingPeriod} onValueChange={(v) => setBillingPeriod(v as "monthly" | "yearly")}>
            <TabsList>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
              <TabsTrigger value="yearly">
                Yearly
                <span className="text-primary">Save 17%</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div className="p-4">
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
                <div
                  key={key}
                  className={cn(
                    "rounded-2xl border p-5 flex flex-col transition-all duration-200",
                    isCurrent
                      ? "border-primary/50 bg-primary/5"
                      : " hover:border-primary/30 hover:bg-muted/30"
                  )}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-base font-medium">{plan.name}</h4>
                    {isCurrent && (
                      <Badge className="text-xs bg-primary/10 text-primary rounded-full">
                        Current
                      </Badge>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground mb-4 line-clamp-1">
                    {plan.description}
                  </p>

                  <div className="mb-5">
                    <span className="text-3xl font-semibold tracking-tight">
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

                  <ul className="space-y-2.5 flex-1 mb-5">
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon className="size-4 text-primary shrink-0" weight="fill" />
                      <span className="text-xs text-muted-foreground">
                        {plan.limits.members} team member{plan.limits.members !== 1 && "s"}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon className="size-4 text-primary shrink-0" weight="fill" />
                      <span className="text-xs text-muted-foreground">
                        {plan.limits.activeTests} active tests
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon className="size-4 text-primary shrink-0" weight="fill" />
                      <span className="text-xs text-muted-foreground">
                        {plan.limits.concurrentParticipants.toLocaleString()} concurrent participants
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon className="size-4 text-primary shrink-0" weight="fill" />
                      <span className="text-xs text-muted-foreground">
                        {plan.limits.results.toLocaleString()} results/mo
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircleIcon className="size-4 text-primary shrink-0" weight="fill" />
                      <span className="text-xs text-muted-foreground">
                        {plan.limits.aiQuestionGeneration.toLocaleString()} AI generations/mo
                      </span>
                    </li>
                  </ul>

                  <Button
                    variant={buttonConfig.variant}
                    className="w-full"
                    disabled={buttonConfig.disabled || (buttonConfig.action === "manage" && isManaging)}
                    onClick={handleClick}
                    loading={buttonConfig.action === "manage" && isManaging}
                    loadingText="Opening..."
                  >
                    {buttonConfig.text}
                  </Button>
                </div>
              );
            }
          )}
        </div>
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
