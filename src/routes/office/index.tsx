import { createFileRoute } from "@tanstack/react-router";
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

// Mock data
const stats = [
  {
    label: "Organizations",
    value: "1,247",
    change: "+12%",
    trend: "up",
    icon: BuildingsIcon,
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-600",
  },
  {
    label: "Users",
    value: "8,392",
    change: "+8%",
    trend: "up",
    icon: UsersIcon,
    iconBg: "bg-violet-500/10",
    iconColor: "text-violet-600",
  },
  {
    label: "Active Tests",
    value: "156",
    change: "-3%",
    trend: "down",
    icon: ListChecksIcon,
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-600",
  },
  {
    label: "Test Attempts",
    value: "24,891",
    change: "+15%",
    trend: "up",
    icon: ClipboardTextIcon,
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-600",
  },
  {
    label: "AI Generations",
    value: "5,672",
    change: "+22%",
    trend: "up",
    icon: SparkleIcon,
    iconBg: "bg-pink-500/10",
    iconColor: "text-pink-600",
  },
  {
    label: "MRR",
    value: "$12,450",
    change: "+18%",
    trend: "up",
    icon: CurrencyDollarIcon,
    iconBg: "bg-green-500/10",
    iconColor: "text-green-600",
  },
];

const planDistribution = [
  { plan: "Free", count: 892, percentage: 71.5, color: "bg-muted-foreground" },
  { plan: "Pro", count: 284, percentage: 22.8, color: "bg-primary" },
  { plan: "Max", count: 62, percentage: 5.0, color: "bg-amber-500" },
  { plan: "Enterprise", count: 9, percentage: 0.7, color: "bg-purple-500" },
];

const recentOrganizations = [
  { id: 1, name: "Acme Corp", owner: "john@acme.com", plan: "Pro", members: 12, created: "2 hours ago" },
  { id: 2, name: "TechStart", owner: "sarah@techstart.io", plan: "Free", members: 3, created: "5 hours ago" },
  { id: 3, name: "EduLearn", owner: "mike@edulearn.com", plan: "Max", members: 45, created: "1 day ago" },
  { id: 4, name: "HealthPlus", owner: "lisa@healthplus.org", plan: "Pro", members: 8, created: "1 day ago" },
  { id: 5, name: "StartupXYZ", owner: "tom@startupxyz.co", plan: "Free", members: 2, created: "2 days ago" },
];

const recentUsers = [
  { id: 1, name: "John Smith", email: "john@acme.com", orgs: 2, created: "1 hour ago" },
  { id: 2, name: "Sarah Connor", email: "sarah@techstart.io", orgs: 1, created: "3 hours ago" },
  { id: 3, name: "Mike Johnson", email: "mike@edulearn.com", orgs: 3, created: "6 hours ago" },
  { id: 4, name: "Lisa Park", email: "lisa@healthplus.org", orgs: 1, created: "12 hours ago" },
  { id: 5, name: "Tom Wilson", email: "tom@startupxyz.co", orgs: 1, created: "1 day ago" },
];

function PlanBadge({ plan }: { plan: string }) {
  const variants: Record<string, "default" | "secondary" | "outline"> = {
    Free: "secondary",
    Pro: "default",
    Max: "outline",
    Enterprise: "outline",
  };

  return <Badge variant={variants[plan] || "secondary"}>{plan}</Badge>;
}

function OfficeDashboard() {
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
        {stats.map((stat) => (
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
        ))}
      </div>

      {/* Plan Distribution & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Plan Distribution */}
        <div className="p-4 rounded-2xl border border-border/50 bg-card">
          <h2 className="text-sm font-medium mb-4">Plan Distribution</h2>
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
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Organizations */}
        <div className="lg:col-span-2 p-4 rounded-2xl border border-border/50 bg-card">
          <h2 className="text-sm font-medium mb-4">Recent Organizations</h2>
          <div className="space-y-3">
            {recentOrganizations.map((org) => (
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
                    {org.members} members
                  </span>
                  <span className="text-xs text-muted-foreground w-20 text-right hidden md:block">
                    {org.created}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Users */}
      <div className="p-4 rounded-2xl border border-border/50 bg-card">
        <h2 className="text-sm font-medium mb-4">Recent Users</h2>
        <div className="space-y-3">
          {recentUsers.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between py-2 border-b border-border/50 last:border-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary">
                    {user.name.charAt(0)}
                  </span>
                </div>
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
          ))}
        </div>
      </div>
    </div>
  );
}
