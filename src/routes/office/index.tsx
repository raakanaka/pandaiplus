import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ListChecksIcon } from "@phosphor-icons/react/dist/csr/ListChecks";
import { ClipboardTextIcon } from "@phosphor-icons/react/dist/csr/ClipboardText";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { CurrencyDollarIcon } from "@phosphor-icons/react/dist/csr/CurrencyDollar";
import { TrendUpIcon } from "@phosphor-icons/react/dist/csr/TrendUp";
import { TrendDownIcon } from "@phosphor-icons/react/dist/csr/TrendDown";

export const Route = createFileRoute("/office/")({
  component: OfficeDashboard,
});

function formatNumber(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`.replace(".0K", "K");
  }
  return value.toLocaleString();
}

function formatCurrency(value: number): string {
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(1)}K`.replace(".0K", "K");
  }
  return `$${value.toLocaleString()}`;
}

function PlanBadge({ plan }: { plan: string }) {
  const variants: Record<string, "default" | "secondary" | "outline"> = {
    Free: "secondary",
    Pro: "default",
    Max: "outline",
    Enterprise: "outline",
  };

  return <Badge variant={variants[plan] || "secondary"}>{plan}</Badge>;
}

function StatCardSkeleton() {
  return (
    <div className="p-4 rounded-2xl border border-border/50 bg-card animate-pulse">
      <div className="flex items-center gap-3 mb-3">
        <div className="size-10 rounded-xl bg-muted" />
        <div className="h-3 w-20 bg-muted rounded" />
      </div>
      <div className="h-8 w-24 bg-muted rounded mb-2" />
      <div className="h-3 w-32 bg-muted rounded" />
    </div>
  );
}

function ListItemSkeleton() {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/50 last:border-0 last:pb-0 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="size-9 rounded-lg bg-muted" />
        <div>
          <div className="h-4 w-32 bg-muted rounded mb-1" />
          <div className="h-3 w-24 bg-muted rounded" />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="h-5 w-12 bg-muted rounded" />
      </div>
    </div>
  );
}

function OfficeDashboard() {
  const dashboardStats = useQuery(api.office.dashboard.getDashboardStats);
  const planDistribution = useQuery(api.office.dashboard.getPlanDistribution);
  const recentOrganizations = useQuery(api.office.dashboard.getRecentOrganizations, { limit: 5 });
  const recentUsers = useQuery(api.office.dashboard.getRecentUsers, { limit: 5 });

  const stats = dashboardStats ? [
    {
      label: "Organizations",
      value: formatNumber(dashboardStats.organizations.value),
      change: dashboardStats.organizations.change,
      trend: dashboardStats.organizations.trend,
      icon: BuildingsIcon,
      iconBg: "bg-blue-500/10",
      iconColor: "text-blue-600",
    },
    {
      label: "Users",
      value: formatNumber(dashboardStats.users.value),
      change: dashboardStats.users.change,
      trend: dashboardStats.users.trend,
      icon: UsersIcon,
      iconBg: "bg-violet-500/10",
      iconColor: "text-violet-600",
    },
    {
      label: "Active Tests",
      value: formatNumber(dashboardStats.activeTests.value),
      change: dashboardStats.activeTests.change,
      trend: dashboardStats.activeTests.trend,
      icon: ListChecksIcon,
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-600",
    },
    {
      label: "Test Attempts",
      value: formatNumber(dashboardStats.testAttempts.value),
      change: dashboardStats.testAttempts.change,
      trend: dashboardStats.testAttempts.trend,
      icon: ClipboardTextIcon,
      iconBg: "bg-amber-500/10",
      iconColor: "text-amber-600",
    },
    {
      label: "AI Generations",
      value: formatNumber(dashboardStats.aiGenerations.value),
      change: dashboardStats.aiGenerations.change,
      trend: dashboardStats.aiGenerations.trend,
      icon: SparkleIcon,
      iconBg: "bg-pink-500/10",
      iconColor: "text-pink-600",
    },
    {
      label: "MRR",
      value: formatCurrency(dashboardStats.mrr.value),
      change: dashboardStats.mrr.change,
      trend: dashboardStats.mrr.trend,
      icon: CurrencyDollarIcon,
      iconBg: "bg-green-500/10",
      iconColor: "text-green-600",
    },
  ] : null;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Overview of your platform metrics
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats ? (
          stats.map((stat) => (
            <div key={stat.label} className="p-4 rounded-2xl border border-border/50 bg-card">
              <div className="flex items-center gap-3 mb-3">
                <div className={`size-10 rounded-xl ${stat.iconBg} flex items-center justify-center`}>
                  <stat.icon className={`size-5 ${stat.iconColor}`} weight="fill" />
                </div>
                <span className="text-xs text-muted-foreground font-medium">{stat.label}</span>
              </div>
              <div className="text-3xl font-semibold tracking-tight tabular-nums">
                {stat.value}
              </div>
              <div className="flex items-center gap-1 mt-1">
                {stat.trend === "up" ? (
                  <TrendUpIcon className="size-3.5 text-green-500" />
                ) : (
                  <TrendDownIcon className="size-3.5 text-red-500" />
                )}
                <span className={`text-xs font-medium ${stat.trend === "up" ? "text-green-500" : "text-red-500"}`}>
                  {stat.change}
                </span>
                <span className="text-xs text-muted-foreground">vs last month</span>
              </div>
            </div>
          ))
        ) : (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        )}
      </div>

      {/* Plan Distribution & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Plan Distribution */}
        <div className="p-4 rounded-2xl border border-border/50 bg-card">
          <h2 className="text-sm font-medium mb-4">Plan Distribution</h2>
          {planDistribution ? (
            <div className="space-y-4">
              {planDistribution.map((item) => (
                <div key={item.plan}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium">{item.plan}</span>
                    <span className="text-muted-foreground text-xs">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full ${item.color}`}
                      style={{ width: `${Math.max(item.percentage, 1)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4 animate-pulse">
              {[1, 2, 3, 4].map((i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="h-4 w-16 bg-muted rounded" />
                    <div className="h-3 w-20 bg-muted rounded" />
                  </div>
                  <div className="h-1.5 bg-muted rounded-full" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Organizations */}
        <div className="lg:col-span-2 p-4 rounded-2xl border border-border/50 bg-card">
          <h2 className="text-sm font-medium mb-4">Recent Organizations</h2>
          <div className="space-y-3">
            {recentOrganizations ? (
              recentOrganizations.length > 0 ? (
                recentOrganizations.map((org) => (
                  <div
                    key={org.id}
                    className="flex items-center justify-between py-2 border-b border-border/50 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="size-9 rounded-lg bg-muted flex items-center justify-center">
                        <BuildingsIcon className="size-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{org.name}</p>
                        <p className="text-xs text-muted-foreground">{org.owner}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <PlanBadge plan={org.plan} />
                      <span className="text-xs text-muted-foreground w-20 text-right hidden sm:block">
                        {org.members} member{org.members !== 1 ? "s" : ""}
                      </span>
                      <span className="text-xs text-muted-foreground w-20 text-right hidden md:block">
                        {org.created}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No organizations yet
                </p>
              )
            ) : (
              <>
                <ListItemSkeleton />
                <ListItemSkeleton />
                <ListItemSkeleton />
                <ListItemSkeleton />
                <ListItemSkeleton />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Recent Users */}
      <div className="p-4 rounded-2xl border border-border/50 bg-card">
        <h2 className="text-sm font-medium mb-4">Recent Users</h2>
        <div className="space-y-3">
          {recentUsers ? (
            recentUsers.length > 0 ? (
              recentUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between py-2 border-b border-border/50 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    {user.image ? (
                      <img
                        src={user.image}
                        alt={user.name}
                        className="size-9 rounded-full object-cover"
                      />
                    ) : (
                      <div className="size-9 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-muted-foreground">
                      {user.orgs} org{user.orgs !== 1 ? "s" : ""}
                    </span>
                    <span className="text-xs text-muted-foreground w-20 text-right hidden sm:block">
                      {user.created}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No users yet
              </p>
            )
          ) : (
            <>
              <ListItemSkeleton />
              <ListItemSkeleton />
              <ListItemSkeleton />
              <ListItemSkeleton />
              <ListItemSkeleton />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
