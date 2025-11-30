import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ListChecksIcon } from "@phosphor-icons/react/dist/csr/ListChecks";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { TrendUpIcon } from "@phosphor-icons/react/dist/csr/TrendUp";
import { TrendDownIcon } from "@phosphor-icons/react/dist/csr/TrendDown";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { TargetIcon } from "@phosphor-icons/react/dist/csr/Target";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { ChartPieIcon } from "@phosphor-icons/react/dist/csr/ChartPie";

export const Route = createFileRoute("/office/analytics")({
  component: AnalyticsPage,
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
        <div className="h-3 w-24 bg-muted rounded" />
      </div>
      <div className="h-8 w-16 bg-muted rounded mb-2" />
      <div className="h-3 w-20 bg-muted rounded" />
    </div>
  );
}

function AnalyticsPage() {
  const testAnalytics = useQuery(api.office.analytics.getTestAnalytics);
  const questionAnalytics = useQuery(api.office.analytics.getQuestionAnalytics);
  const aiUsage = useQuery(api.office.analytics.getAIUsageAnalytics);
  const growth = useQuery(api.office.analytics.getGrowthMetrics);
  const recentActivity = useQuery(api.office.analytics.getRecentActivity);

  const isLoading = !testAnalytics || !questionAnalytics || !aiUsage || !growth;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Product Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Platform metrics and insights from your database
          </p>
        </div>
        <a
          href="https://umami.evaly.io"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowSquareOutIcon className="w-4 h-4" />
          Open Umami
        </a>
      </div>

      {/* Growth Stats */}
      <div>
        <h2 className="text-sm font-medium text-muted-foreground mb-3">This Month</h2>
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
              <GrowthCard
                label="Organizations"
                icon={BuildingsIcon}
                iconBg="bg-blue-500/10"
                iconColor="text-blue-600"
                value={growth.organizations.thisMonth}
                total={growth.organizations.total}
                growth={growth.organizations.growth}
              />
              <GrowthCard
                label="Users"
                icon={UsersIcon}
                iconBg="bg-violet-500/10"
                iconColor="text-violet-600"
                value={growth.users.thisMonth}
                total={growth.users.total}
                growth={growth.users.growth}
              />
              <GrowthCard
                label="Tests Created"
                icon={ListChecksIcon}
                iconBg="bg-emerald-500/10"
                iconColor="text-emerald-600"
                value={growth.tests.thisMonth}
                total={growth.tests.total}
                growth={growth.tests.growth}
              />
              <GrowthCard
                label="Test Attempts"
                icon={CheckCircleIcon}
                iconBg="bg-amber-500/10"
                iconColor="text-amber-600"
                value={growth.attempts.thisMonth}
                total={growth.attempts.total}
                growth={growth.attempts.growth}
              />
            </>
          )}
        </div>
      </div>

      {/* Test Performance Stats */}
      <div>
        <h2 className="text-sm font-medium text-muted-foreground mb-3">Test Performance</h2>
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
                label="Completion Rate"
                icon={TargetIcon}
                iconBg="bg-green-500/10"
                iconColor="text-green-600"
                value={`${testAnalytics.attempts.completionRate}%`}
                subtitle={`${testAnalytics.attempts.completed.toLocaleString()} of ${testAnalytics.attempts.total.toLocaleString()} attempts`}
              />
              <StatCard
                label="Average Score"
                icon={ChartPieIcon}
                iconBg="bg-blue-500/10"
                iconColor="text-blue-600"
                value={`${testAnalytics.scores.average}%`}
                subtitle={`${testAnalytics.scores.passRate}% pass rate`}
              />
              <StatCard
                label="Avg. Duration"
                icon={ClockIcon}
                iconBg="bg-purple-500/10"
                iconColor="text-purple-600"
                value={`${testAnalytics.duration.averageMinutes}m`}
                subtitle="per completed attempt"
              />
              <StatCard
                label="AI Generations"
                icon={SparkleIcon}
                iconBg="bg-pink-500/10"
                iconColor="text-pink-600"
                value={aiUsage.total.toLocaleString()}
                subtitle="total AI operations"
              />
            </>
          )}
        </div>
      </div>

      {/* Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Test Status Breakdown */}
        <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
          <div className="p-4 border-b border-border/50">
            <h2 className="text-sm font-medium">Test Status</h2>
          </div>
          <div className="p-4">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex justify-between mb-1">
                      <div className="h-3 w-20 bg-muted rounded" />
                      <div className="h-3 w-8 bg-muted rounded" />
                    </div>
                    <div className="h-2 bg-muted rounded-full" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <ProgressBar
                  label="Active"
                  value={testAnalytics.tests.active}
                  total={testAnalytics.tests.total}
                  color="bg-green-500"
                />
                <ProgressBar
                  label="Scheduled"
                  value={testAnalytics.tests.scheduled}
                  total={testAnalytics.tests.total}
                  color="bg-blue-500"
                />
                <ProgressBar
                  label="Draft"
                  value={testAnalytics.tests.draft}
                  total={testAnalytics.tests.total}
                  color="bg-amber-500"
                />
                <ProgressBar
                  label="Finished"
                  value={testAnalytics.tests.finished}
                  total={testAnalytics.tests.total}
                  color="bg-gray-400"
                />
              </div>
            )}
          </div>
        </div>

        {/* Question Types */}
        <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
          <div className="p-4 border-b border-border/50">
            <h2 className="text-sm font-medium">Question Types</h2>
            {questionAnalytics && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {questionAnalytics.total.toLocaleString()} total questions
              </p>
            )}
          </div>
          <div className="p-4">
            {!questionAnalytics ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex justify-between mb-1">
                      <div className="h-3 w-24 bg-muted rounded" />
                      <div className="h-3 w-12 bg-muted rounded" />
                    </div>
                    <div className="h-2 bg-muted rounded-full" />
                  </div>
                ))}
              </div>
            ) : questionAnalytics.distribution.length > 0 ? (
              <div className="space-y-4">
                {questionAnalytics.distribution.slice(0, 5).map((item) => (
                  <ProgressBar
                    key={item.type}
                    label={formatQuestionType(item.type)}
                    value={item.count}
                    total={questionAnalytics.total}
                    color="bg-primary"
                    showPercentage
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No questions yet
              </p>
            )}
          </div>
        </div>

        {/* AI Usage Breakdown */}
        <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
          <div className="p-4 border-b border-border/50">
            <h2 className="text-sm font-medium">AI Usage Breakdown</h2>
            {aiUsage && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {aiUsage.total.toLocaleString()} total operations
              </p>
            )}
          </div>
          <div className="p-4">
            {!aiUsage ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex justify-between mb-1">
                      <div className="h-3 w-28 bg-muted rounded" />
                      <div className="h-3 w-12 bg-muted rounded" />
                    </div>
                    <div className="h-2 bg-muted rounded-full" />
                  </div>
                ))}
              </div>
            ) : aiUsage.breakdown.length > 0 ? (
              <div className="space-y-4">
                {aiUsage.breakdown.map((item, index) => (
                  <ProgressBar
                    key={item.type}
                    label={item.type}
                    value={item.count}
                    total={aiUsage.total}
                    color={["bg-pink-500", "bg-violet-500", "bg-blue-500", "bg-emerald-500"][index % 4]}
                    showPercentage
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No AI usage yet
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
        <div className="p-4 border-b border-border/50">
          <h2 className="text-sm font-medium">Recent Activity</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Event</TableHead>
              <TableHead>Details</TableHead>
              <TableHead className="text-right">Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!recentActivity ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={i} className="animate-pulse">
                  <TableCell><div className="h-4 w-40 bg-muted rounded" /></TableCell>
                  <TableCell><div className="h-4 w-24 bg-muted rounded" /></TableCell>
                  <TableCell><div className="h-4 w-16 bg-muted rounded ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : recentActivity.length > 0 ? (
              recentActivity.map((activity, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <ActivityIcon type={activity.type} />
                      <span className="text-sm">{activity.title}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {activity.subtitle}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground text-sm">
                    {formatRelativeTime(activity.timestamp)}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                  No recent activity
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function GrowthCard({
  label,
  icon: Icon,
  iconBg,
  iconColor,
  value,
  total,
  growth,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string; weight?: "fill" | "regular" }>;
  iconBg: string;
  iconColor: string;
  value: number;
  total: number;
  growth: number;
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
        +{value}
      </div>
      <div className="flex items-center gap-2 mt-1">
        <div className="flex items-center gap-1">
          {growth >= 0 ? (
            <TrendUpIcon className="size-3.5 text-green-500" />
          ) : (
            <TrendDownIcon className="size-3.5 text-red-500" />
          )}
          <span className={`text-xs font-medium ${growth >= 0 ? "text-green-500" : "text-red-500"}`}>
            {growth >= 0 ? "+" : ""}{growth}%
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          {total.toLocaleString()} total
        </span>
      </div>
    </div>
  );
}

function StatCard({
  label,
  icon: Icon,
  iconBg,
  iconColor,
  value,
  subtitle,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string; weight?: "fill" | "regular" }>;
  iconBg: string;
  iconColor: string;
  value: string;
  subtitle: string;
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
      <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
    </div>
  );
}

function ProgressBar({
  label,
  value,
  total,
  color,
  showPercentage = false,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
  showPercentage?: boolean;
}) {
  const percentage = total > 0 ? (value / total) * 100 : 0;

  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1.5">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground text-xs">
          {value.toLocaleString()}
          {showPercentage && ` (${Math.round(percentage)}%)`}
        </span>
      </div>
      <div className="w-full bg-muted rounded-full h-1.5">
        <div
          className={`h-1.5 rounded-full ${color}`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  );
}

function ActivityIcon({ type }: { type: string }) {
  switch (type) {
    case "test_created":
      return <ListChecksIcon className="size-4 text-emerald-500" />;
    case "attempt_completed":
      return <CheckCircleIcon className="size-4 text-blue-500" />;
    case "org_created":
      return <BuildingsIcon className="size-4 text-violet-500" />;
    default:
      return <div className="size-4 rounded-full bg-muted" />;
  }
}

function formatQuestionType(type: string): string {
  const typeMap: Record<string, string> = {
    multiple_choice: "Multiple Choice",
    multiple_response: "Multiple Response",
    essay: "Essay",
    true_false: "True/False",
    short_answer: "Short Answer",
    fill_blank: "Fill in the Blank",
    matching: "Matching",
    ordering: "Ordering",
  };
  return typeMap[type] || type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
