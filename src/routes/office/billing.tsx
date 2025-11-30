import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CurrencyDollarIcon } from "@phosphor-icons/react/dist/csr/CurrencyDollar";
import { ChartLineUpIcon } from "@phosphor-icons/react/dist/csr/ChartLineUp";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { CreditCardIcon } from "@phosphor-icons/react/dist/csr/CreditCard";
import { TrendUpIcon } from "@phosphor-icons/react/dist/csr/TrendUp";
import { TrendDownIcon } from "@phosphor-icons/react/dist/csr/TrendDown";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { ArrowUpIcon } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { CrownIcon } from "@phosphor-icons/react/dist/csr/Crown";

export const Route = createFileRoute("/office/billing")({
  component: BillingPage,
});

function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

function StatCardSkeleton() {
  return (
    <div className="p-4 rounded-2xl border border-border/50 bg-card animate-pulse">
      <div className="flex items-center gap-3 mb-3">
        <div className="size-10 rounded-xl bg-muted" />
        <div className="h-3 w-16 bg-muted rounded" />
      </div>
      <div className="h-8 w-24 bg-muted rounded mb-2" />
      <div className="h-3 w-20 bg-muted rounded" />
    </div>
  );
}

function BillingPage() {
  const billingStats = useQuery(api.office.billing.getBillingStats);
  const revenueByPlan = useQuery(api.office.billing.getRevenueByPlan);
  const recentChanges = useQuery(api.office.billing.getRecentPlanChanges);
  const products = useQuery(api.office.billing.getProducts);

  const isLoading = !billingStats || !revenueByPlan;
  const totalMrr = revenueByPlan?.reduce((sum, p) => sum + p.mrr, 0) ?? 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Billing</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Subscription analytics and revenue metrics
          </p>
        </div>
        <a
          href="https://polar.sh/dashboard"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowSquareOutIcon className="w-4 h-4" />
          Open Polar
        </a>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              label="MRR"
              value={billingStats.mrr.formatted}
              icon={CurrencyDollarIcon}
              iconBg="bg-green-500/10"
              iconColor="text-green-600"
              change={billingStats.subscriptionGrowth}
            />
            <StatCard
              label="ARR"
              value={billingStats.arr.formatted}
              icon={ChartLineUpIcon}
              iconBg="bg-blue-500/10"
              iconColor="text-blue-600"
              change={billingStats.subscriptionGrowth}
            />
            <StatCard
              label="Organizations"
              value={billingStats.customers.toLocaleString()}
              icon={UsersIcon}
              iconBg="bg-violet-500/10"
              iconColor="text-violet-600"
              subtitle={`${billingStats.planCounts.free} free`}
            />
            <StatCard
              label="Paid Subscriptions"
              value={billingStats.activeSubscriptions.toLocaleString()}
              icon={CreditCardIcon}
              iconBg="bg-amber-500/10"
              iconColor="text-amber-600"
              change={billingStats.subscriptionGrowth}
            />
          </>
        )}
      </div>

      {/* Plan Distribution & Recent Changes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Plan Distribution */}
        <div className="p-4 rounded-2xl border border-border/50 bg-card">
          <h2 className="text-sm font-medium mb-4">Revenue by Plan</h2>
          {!revenueByPlan ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex justify-between mb-1">
                    <div className="h-3 w-24 bg-muted rounded" />
                    <div className="h-3 w-16 bg-muted rounded" />
                  </div>
                  <div className="h-2 bg-muted rounded-full" />
                </div>
              ))}
            </div>
          ) : revenueByPlan.length > 0 ? (
            <div className="space-y-4">
              {revenueByPlan.map((item) => (
                <div key={item.plan}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium">{item.plan}</span>
                    <span className="text-muted-foreground text-xs">
                      ${Math.round(item.mrr).toLocaleString()}/mo
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-muted rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${item.color}`}
                        style={{ width: `${totalMrr > 0 ? (item.mrr / totalMrr) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-12 text-right">
                      {item.count} subs
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No paid subscriptions yet
            </div>
          )}
        </div>

        {/* Recent Subscription Changes */}
        <div className="lg:col-span-2 rounded-2xl border border-border/50 bg-card overflow-hidden">
          <div className="p-4 border-b border-border/50">
            <h2 className="text-sm font-medium">Recent Subscription Activity</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Organization</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead className="text-right">When</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!recentChanges ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i} className="animate-pulse">
                    <TableCell><div className="h-4 w-32 bg-muted rounded" /></TableCell>
                    <TableCell><div className="h-5 w-20 bg-muted rounded" /></TableCell>
                    <TableCell><div className="h-5 w-12 bg-muted rounded" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-muted rounded ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : recentChanges.length > 0 ? (
                recentChanges.map((change) => (
                  <TableRow key={change.id}>
                    <TableCell>
                      <div>
                        <p className="text-sm font-medium">{change.organizationName}</p>
                        <p className="text-xs text-muted-foreground">{change.ownerEmail}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        <TypeIcon type={change.type} />
                        {change.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <PlanBadge plan={change.plan} />
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm">
                      {formatRelativeTime(change.timestamp)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                    No subscription activity yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Polar Products */}
      {products && products.length > 0 && (
        <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
          <div className="p-4 border-b border-border/50">
            <h2 className="text-sm font-medium">Polar Products</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Products configured in your Polar dashboard
            </p>
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="p-4 rounded-xl border border-border/50 bg-background"
              >
                <h3 className="font-medium text-sm">{product.name}</h3>
                {product.price && (
                  <p className="text-2xl font-semibold mt-2">
                    ${(product.price / 100).toLocaleString()}
                    <span className="text-sm font-normal text-muted-foreground">
                      /{product.interval === "year" ? "year" : "month"}
                    </span>
                  </p>
                )}
                {product.description && (
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                    {product.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  iconBg,
  iconColor,
  change,
  subtitle,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string; weight?: "fill" | "regular" }>;
  iconBg: string;
  iconColor: string;
  change?: number;
  subtitle?: string;
}) {
  return (
    <div className="p-4 rounded-2xl border border-border/50 bg-card">
      <div className="flex items-center gap-3 mb-3">
        <div className={`size-10 rounded-xl ${iconBg} flex items-center justify-center`}>
          <Icon className={`size-5 ${iconColor}`} weight="fill" />
        </div>
        <span className="text-xs text-muted-foreground font-medium">{label}</span>
      </div>
      <div className="text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </div>
      {change !== undefined && (
        <div className="flex items-center gap-1 mt-1">
          {change >= 0 ? (
            <TrendUpIcon className="size-3.5 text-green-500" />
          ) : (
            <TrendDownIcon className="size-3.5 text-red-500" />
          )}
          <span className={`text-xs font-medium ${change >= 0 ? "text-green-500" : "text-red-500"}`}>
            {change >= 0 ? "+" : ""}{change}%
          </span>
          <span className="text-xs text-muted-foreground">vs last month</span>
        </div>
      )}
      {subtitle && (
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
      )}
    </div>
  );
}

function PlanBadge({ plan }: { plan: string }) {
  const config: Record<string, { variant: "default" | "secondary" | "outline"; className?: string }> = {
    free: { variant: "secondary" },
    pro: { variant: "default" },
    max: { variant: "outline", className: "border-amber-500 text-amber-500" },
  };

  const { variant, className } = config[plan] || { variant: "secondary" as const };

  return (
    <Badge variant={variant} className={className}>
      {plan.charAt(0).toUpperCase() + plan.slice(1)}
    </Badge>
  );
}

function TypeIcon({ type }: { type: string }) {
  switch (type) {
    case "subscription":
      return <CrownIcon className="size-3 mr-1" />;
    case "change":
      return <ArrowUpIcon className="size-3 mr-1" />;
    default:
      return null;
  }
}
