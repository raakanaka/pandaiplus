import { createFileRoute } from "@tanstack/react-router";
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
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { XCircleIcon } from "@phosphor-icons/react/dist/csr/XCircle";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";

export const Route = createFileRoute("/office/billing")({
  component: BillingPage,
});

// Mock data
const stats = [
  {
    label: "MRR",
    value: "$12,450",
    change: "+18%",
    trend: "up",
    icon: CurrencyDollarIcon,
    iconBg: "bg-green-500/10",
    iconColor: "text-green-600",
  },
  {
    label: "ARR",
    value: "$149,400",
    change: "+18%",
    trend: "up",
    icon: ChartLineUpIcon,
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-600",
  },
  {
    label: "Customers",
    value: "355",
    change: "+12%",
    trend: "up",
    icon: UsersIcon,
    iconBg: "bg-violet-500/10",
    iconColor: "text-violet-600",
  },
  {
    label: "Active Subs",
    value: "312",
    change: "+8%",
    trend: "up",
    icon: CreditCardIcon,
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-600",
  },
];

const planDistribution = [
  { plan: "Pro Monthly", count: 156, mrr: 6084, color: "bg-primary" },
  { plan: "Pro Yearly", count: 94, mrr: 3055, color: "bg-primary/70" },
  { plan: "Max Monthly", count: 42, mrr: 5418, color: "bg-amber-500" },
  { plan: "Max Yearly", count: 18, mrr: 1935, color: "bg-amber-500/70" },
  { plan: "Enterprise", count: 2, mrr: 2500, color: "bg-purple-500" },
];

const recentTransactions = [
  { id: "1", customer: "john@acme.com", type: "subscription", plan: "Pro", amount: 39, status: "succeeded", date: "2 hours ago" },
  { id: "2", customer: "sarah@techstart.io", type: "subscription", plan: "Pro", amount: 39, status: "succeeded", date: "5 hours ago" },
  { id: "3", customer: "mike@edulearn.com", type: "upgrade", plan: "Max", amount: 129, status: "succeeded", date: "1 day ago" },
  { id: "4", customer: "lisa@healthplus.org", type: "subscription", plan: "Pro", amount: 390, status: "succeeded", date: "1 day ago" },
  { id: "5", customer: "tom@startupxyz.co", type: "subscription", plan: "Pro", amount: 39, status: "failed", date: "2 days ago" },
  { id: "6", customer: "amy@globalfinance.com", type: "subscription", plan: "Enterprise", amount: 1250, status: "succeeded", date: "3 days ago" },
  { id: "7", customer: "dan@creativeagency.io", type: "refund", plan: "Pro", amount: -39, status: "succeeded", date: "4 days ago" },
  { id: "8", customer: "kim@datasolutions.co", type: "subscription", plan: "Max", amount: 129, status: "pending", date: "4 days ago" },
];

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { icon: React.ElementType; className: string; label: string }> = {
    succeeded: { icon: CheckCircleIcon, className: "text-green-500", label: "Succeeded" },
    failed: { icon: XCircleIcon, className: "text-red-500", label: "Failed" },
    pending: { icon: ClockIcon, className: "text-amber-500", label: "Pending" },
  };

  const { icon: Icon, className, label } = config[status] || config.pending;

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <Icon className="w-4 h-4" weight="fill" />
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}

function BillingPage() {
  const totalMrr = planDistribution.reduce((sum, p) => sum + p.mrr, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Billing</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Payment analytics from Polar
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

      {/* Plan Distribution & Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Plan Distribution */}
        <div className="p-4 rounded-2xl border border-border/50 bg-card">
          <h2 className="text-sm font-medium mb-4">Revenue by Plan</h2>
          <div className="space-y-4">
            {planDistribution.map((item) => (
              <div key={item.plan}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium">{item.plan}</span>
                  <span className="text-muted-foreground text-xs">
                    ${item.mrr.toLocaleString()}/mo
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-muted rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full ${item.color}`}
                      style={{ width: `${(item.mrr / totalMrr) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-12 text-right">
                    {item.count} subs
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-2 rounded-2xl border border-border/50 bg-card overflow-hidden">
          <div className="p-4 border-b border-border/50">
            <h2 className="text-sm font-medium">Recent Transactions</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentTransactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell>
                    <p className="text-sm">{tx.customer}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="capitalize">
                      {tx.type}
                    </Badge>
                  </TableCell>
                  <TableCell className={`text-right font-medium ${tx.amount < 0 ? "text-red-500" : ""}`}>
                    {tx.amount < 0 ? "-" : ""}${Math.abs(tx.amount)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={tx.status} />
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground text-sm">
                    {tx.date}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
