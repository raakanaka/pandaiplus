import { createFileRoute } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { EyeIcon } from "@phosphor-icons/react/dist/csr/Eye";
import { ArrowsClockwiseIcon } from "@phosphor-icons/react/dist/csr/ArrowsClockwise";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { TrendUpIcon } from "@phosphor-icons/react/dist/csr/TrendUp";
import { TrendDownIcon } from "@phosphor-icons/react/dist/csr/TrendDown";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";

export const Route = createFileRoute("/office/analytics")({
  component: AnalyticsPage,
});

// Mock data
const stats = [
  {
    label: "Visitors (Today)",
    value: "1,247",
    change: "+12%",
    trend: "up",
    icon: UsersIcon,
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-600",
  },
  {
    label: "Page Views",
    value: "4,892",
    change: "+8%",
    trend: "up",
    icon: EyeIcon,
    iconBg: "bg-violet-500/10",
    iconColor: "text-violet-600",
  },
  {
    label: "Bounce Rate",
    value: "42.3%",
    change: "-5%",
    trend: "up",
    icon: ArrowsClockwiseIcon,
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-600",
  },
  {
    label: "Avg. Duration",
    value: "3m 24s",
    change: "+15%",
    trend: "up",
    icon: ClockIcon,
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-600",
  },
];

const topPages = [
  { path: "/", title: "Homepage", views: 2456, unique: 1823 },
  { path: "/pricing", title: "Pricing", views: 1234, unique: 987 },
  { path: "/features", title: "Features", views: 892, unique: 654 },
  { path: "/docs", title: "Documentation", views: 756, unique: 523 },
  { path: "/blog", title: "Blog", views: 543, unique: 412 },
  { path: "/app", title: "Dashboard", views: 489, unique: 389 },
  { path: "/contact", title: "Contact", views: 234, unique: 198 },
  { path: "/about", title: "About", views: 187, unique: 156 },
];

const topReferrers = [
  { source: "google.com", visitors: 456, percentage: 36.5 },
  { source: "twitter.com", visitors: 234, percentage: 18.8 },
  { source: "linkedin.com", visitors: 189, percentage: 15.2 },
  { source: "producthunt.com", visitors: 145, percentage: 11.6 },
  { source: "github.com", visitors: 98, percentage: 7.9 },
  { source: "direct", visitors: 125, percentage: 10.0 },
];

const countries = [
  { country: "United States", flag: "🇺🇸", visitors: 534, percentage: 42.8 },
  { country: "United Kingdom", flag: "🇬🇧", visitors: 187, percentage: 15.0 },
  { country: "Germany", flag: "🇩🇪", visitors: 134, percentage: 10.7 },
  { country: "Indonesia", flag: "🇮🇩", visitors: 98, percentage: 7.9 },
  { country: "India", flag: "🇮🇳", visitors: 89, percentage: 7.1 },
  { country: "Others", flag: "🌍", visitors: 205, percentage: 16.5 },
];

function AnalyticsPage() {
  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Website analytics from Umami
          </p>
        </div>
        <a
          href="https://analytics.umami.is"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowSquareOutIcon className="w-4 h-4" />
          Open Umami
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
              <span className="text-xs text-muted-foreground">vs yesterday</span>
            </div>
          </div>
        ))}
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Pages */}
        <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
          <div className="p-4 border-b border-border/50">
            <h2 className="text-sm font-medium">Top Pages</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Page</TableHead>
                <TableHead className="text-right">Views</TableHead>
                <TableHead className="text-right">Unique</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topPages.map((page) => (
                <TableRow key={page.path}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{page.title}</p>
                      <p className="text-xs text-muted-foreground">{page.path}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{page.views.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {page.unique.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Top Referrers */}
        <div className="p-4 rounded-2xl border border-border/50 bg-card">
          <h2 className="text-sm font-medium mb-4">Top Referrers</h2>
          <div className="space-y-4">
            {topReferrers.map((ref) => (
              <div key={ref.source}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium">{ref.source}</span>
                  <span className="text-muted-foreground text-xs">
                    {ref.visitors} ({ref.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div
                    className="h-1.5 rounded-full bg-primary"
                    style={{ width: `${ref.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Countries */}
        <div className="lg:col-span-2 p-4 rounded-2xl border border-border/50 bg-card">
          <h2 className="text-sm font-medium mb-4">Top Countries</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {countries.map((country) => (
              <div
                key={country.country}
                className="p-4 rounded-xl border border-border/50 text-center"
              >
                <div className="text-2xl mb-2">{country.flag}</div>
                <p className="text-sm font-medium">{country.country}</p>
                <p className="text-xs text-muted-foreground">
                  {country.visitors} ({country.percentage}%)
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
