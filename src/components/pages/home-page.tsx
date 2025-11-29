import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MarketingLayout } from "@/components/marketing";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";

export function HomePage() {
  return (
    <MarketingLayout>
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 md:pt-32 md:pb-24 overflow-hidden bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/50 text-secondary-foreground text-xs font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              An Alternative to xxxx
            </div>

            <h1 className="text-5xl tracking-tighter leading-14 font-medium md:text-balance mb-6">
              Monitor tests live. <br className="hidden md:block" />
              Get results instantly.
            </h1>

            <p className="w-full max-w-sm font-medium text-muted-foreground mb-10 leading-relaxed">
              The real-time assessment platform for educators and businesses.
              Watch participants, get instant grades, and analyze performance.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Link to="/app">
                <Button size="lg" className="rounded-full">
                  Get started
                  <ArrowRightIcon />
                </Button>
              </Link>
              <Link to="/features">
                <Button variant="outline" size="lg" className="rounded-full">
                  <PlayIcon />
                  See how it works
                </Button>
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-primary" weight="fill" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-primary" weight="fill" />
                <span>Free during beta</span>
              </div>
            </div>
          </div>

          {/* Hero Image / Dashboard Preview */}
          <div className="relative mx-auto max-w-5xl">
            <div className="relative rounded-2xl border border-border/50 bg-card shadow-2xl overflow-hidden aspect-[16/9] md:aspect-[2/1]">
              <div className="absolute inset-0 bg-gradient-to-br from-background via-muted/20 to-background" />

              {/* Abstract Dashboard UI Representation */}
              <div className="absolute inset-4 md:inset-8 flex flex-col gap-4 md:gap-6">
                {/* Header */}
                <div className="h-8 md:h-12 flex items-center justify-between border-b border-border/50 pb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-20 md:w-32 h-4 bg-muted rounded-md animate-pulse" />
                    <div className="hidden md:block w-16 h-4 bg-muted/50 rounded-md" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-muted/50" />
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 grid grid-cols-12 gap-4 md:gap-6">
                  {/* Sidebar */}
                  <div className="hidden md:block col-span-2 space-y-3">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className="w-full h-8 bg-muted/30 rounded-md" />
                    ))}
                  </div>

                  {/* Main Chart Area */}
                  <div className="col-span-12 md:col-span-7 space-y-4">
                    <div className="w-full h-full bg-muted/10 rounded-xl border border-border/50 p-4 relative overflow-hidden">
                      {/* Mock Chart Line */}
                      <svg className="w-full h-full text-primary/20" viewBox="0 0 100 40" preserveAspectRatio="none">
                        <path d="M0 30 Q 10 25, 20 30 T 40 20 T 60 25 T 80 15 T 100 20 V 40 H 0 Z" fill="currentColor" />
                        <path d="M0 30 Q 10 25, 20 30 T 40 20 T 60 25 T 80 15 T 100 20" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-primary" />
                      </svg>
                    </div>
                  </div>

                  {/* Right Panel */}
                  <div className="hidden md:block col-span-3 space-y-4">
                    <div className="w-full h-32 bg-muted/10 rounded-xl border border-border/50" />
                    <div className="w-full h-32 bg-muted/10 rounded-xl border border-border/50" />
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative elements */}
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10" />
            <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -z-10" />
          </div>
        </div>
      </section>

      {/* Stats / Trusted By Section */}
      <section className="py-12 border-y border-border/50 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: "Active Users", value: "30k+" },
              { label: "Tests Created", value: "100k+" },
              { label: "Questions Answered", value: "5M+" },
              { label: "Uptime", value: "99.9%" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl md:text-4xl font-bold text-foreground mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transform your workflow Section -> Real-time Features */}
      <section className="py-24 md:py-32 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row items-center gap-12 md:gap-24">
            <div className="flex-1 space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                Real-time
              </div>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
                Everything happens <br />
                <span className="text-muted-foreground">in real-time.</span>
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                No more refreshing. No more waiting. See everything as it happens,
                from the moment participants join to the instant they submit.
              </p>

              <div className="space-y-4">
                {[
                  "Live Monitoring Dashboard",
                  "Instant Auto-Grading",
                  "Real-time Proctoring",
                  "Presence Tracking"
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <CheckCircleIcon className="w-4 h-4 text-primary" weight="fill" />
                    </div>
                    <span className="text-foreground/80">{item}</span>
                  </div>
                ))}
              </div>

              <Link to="/features">
                <Button size="lg" variant="outline" className="rounded-full mt-4">
                  Explore Features
                  <ArrowRightIcon />
                </Button>
              </Link>
            </div>

            <div className="flex-1 w-full">
              <div className="relative rounded-2xl border border-border/50 bg-muted/20 p-8 aspect-square md:aspect-[4/3] flex items-center justify-center">
                {/* Abstract UI Element */}
                <div className="w-full max-w-sm bg-card rounded-xl shadow-xl border border-border/50 overflow-hidden">
                  <div className="h-10 border-b border-border/50 flex items-center px-4 gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400/80" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
                    <div className="w-3 h-3 rounded-full bg-green-400/80" />
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-24 h-4 bg-muted rounded" />
                      <div className="w-8 h-8 rounded-full bg-primary/10" />
                    </div>
                    <div className="space-y-2">
                      <div className="w-full h-2 bg-muted/50 rounded" />
                      <div className="w-3/4 h-2 bg-muted/50 rounded" />
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4">
                      <div className="h-20 bg-muted/30 rounded-lg border border-border/50" />
                      <div className="h-20 bg-muted/30 rounded-lg border border-border/50" />
                    </div>
                  </div>
                </div>

                {/* Floating Elements */}
                <div className="absolute -right-4 top-1/4 bg-card p-4 rounded-lg shadow-lg border border-border/50 animate-bounce-slow">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                      <CheckCircleIcon weight="fill" className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Student Submitted</div>
                      <div className="text-xs text-muted-foreground">Just now</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Grid Section 1 -> Core Features */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Large Card */}
            <div className="md:col-span-2 rounded-3xl border border-border/50 bg-card p-8 md:p-12 relative overflow-hidden group">
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-4">AI-Powered Questions</h3>
                <p className="text-muted-foreground max-w-md mb-8">
                  Generate high-quality questions instantly. Multiple choice, essays, and more.
                  Create variations automatically.
                </p>
                <div className="flex items-center gap-2 text-primary font-medium cursor-pointer group-hover:gap-3 transition-all">
                  Try AI Generation <ArrowRightIcon />
                </div>
              </div>
              <div className="absolute right-0 bottom-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent" />
              <div className="absolute right-8 bottom-8 w-64 h-48 bg-background rounded-lg shadow-lg border border-border/50 p-4 rotate-3 group-hover:rotate-0 transition-transform duration-500">
                <div className="flex items-end justify-between h-full gap-2">
                  <LightningIcon className="w-full h-full text-primary/20" />
                </div>
              </div>
            </div>

            {/* Small Card 1 */}
            <div className="rounded-3xl border border-border/50 bg-card p-8 flex flex-col justify-between group hover:border-primary/50 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 text-primary">
                <ShieldCheckIcon weight="fill" className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Anti-Cheating</h3>
                <p className="text-muted-foreground text-sm">
                  Randomization, time limits, and monitoring to ensure test integrity.
                </p>
              </div>
            </div>

            {/* Small Card 2 */}
            <div className="rounded-3xl border border-border/50 bg-card p-8 flex flex-col justify-between group hover:border-primary/50 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 text-primary">
                <ClockIcon weight="fill" className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Smart Scheduling</h3>
                <p className="text-muted-foreground text-sm">
                  Schedule tests in advance. Auto-publish results when ready.
                </p>
              </div>
            </div>

            {/* Medium Card */}
            <div className="md:col-span-2 rounded-3xl border border-border/50 bg-card p-8 md:p-12 relative overflow-hidden flex items-center">
              <div className="flex-1 z-10">
                <h3 className="text-2xl font-bold mb-4">Team Collaboration</h3>
                <p className="text-muted-foreground max-w-sm mb-6">
                  Share question banks, collaborate on tests, and manage permissions together.
                </p>
              </div>
              <div className="flex-1 h-full min-h-[200px] relative flex items-center justify-center">
                <UsersIcon className="w-32 h-32 text-primary/20" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Analyze your data Section */}
      <section className="py-24 md:py-32 bg-background">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <div className="max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-6">
              Analytics
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
              Live Analytics <br />
              <span className="text-muted-foreground">Instant Insights.</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Watch trends emerge as responses come in. Identify patterns and insights immediately.
            </p>
          </div>

          <div className="relative max-w-5xl mx-auto">
            <div className="relative rounded-2xl border border-border/50 bg-card shadow-2xl overflow-hidden aspect-[16/9]">
              <div className="absolute inset-0 bg-muted/10" />
              <div className="absolute inset-8 bg-background rounded-xl border border-border/50 shadow-sm p-6 flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <div className="w-48 h-6 bg-muted rounded" />
                  <div className="flex gap-2">
                    <div className="w-20 h-8 bg-muted rounded" />
                    <div className="w-20 h-8 bg-primary rounded" />
                  </div>
                </div>
                <div className="flex-1 grid grid-cols-3 gap-6">
                  <div className="col-span-2 space-y-4">
                    <div className="h-64 bg-muted/20 rounded-lg border border-border/50 flex items-end justify-around p-4 pb-0 gap-2">
                      {[30, 50, 40, 70, 60, 80, 50, 90, 70, 60].map((h, i) => (
                        <div key={i} className="w-full bg-primary/80 rounded-t" style={{ height: `${h}%` }} />
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="h-32 bg-muted/20 rounded-lg border border-border/50" />
                    <div className="h-28 bg-muted/20 rounded-lg border border-border/50" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Globe Section -> Multi-Language */}
      <section className="py-24 md:py-32 bg-background overflow-hidden">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <div className="max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-6">
              Global
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
              Multi-Language Support <br />
              <span className="text-muted-foreground">Reach global audiences.</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Translate tests to any language with one click.
            </p>
          </div>

          <div className="relative max-w-2xl mx-auto aspect-square md:aspect-[4/3] flex items-center justify-center">
            {/* Globe Placeholder */}
            <div className="w-64 h-64 md:w-96 md:h-96 rounded-full bg-gradient-to-br from-muted to-background border border-border/50 relative shadow-2xl flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0.05),transparent)]" />
              {/* Simple Map Dots */}
              <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary rounded-full animate-ping" />
              <div className="absolute top-1/3 right-1/3 w-2 h-2 bg-primary rounded-full animate-ping delay-300" />
              <div className="absolute bottom-1/3 left-1/3 w-2 h-2 bg-primary rounded-full animate-ping delay-700" />

              <div className="text-muted-foreground/20 font-bold text-9xl select-none">
                <TranslateIcon />
              </div>
            </div>

            {/* Floating Card */}
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-card/80 backdrop-blur-md border border-border/50 p-4 rounded-xl shadow-lg flex items-center gap-4">
              <div className="flex -space-x-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs font-medium">
                    {i}
                  </div>
                ))}
              </div>
              <div className="text-sm">
                <div className="font-medium">Active Users</div>
                <div className="text-muted-foreground text-xs">From 50+ countries</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-24 md:py-32 bg-muted/30 border-t border-border/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl mx-auto text-center bg-card rounded-3xl p-12 md:p-24 border border-border/50 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary/20 via-primary to-primary/20" />

            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
              Ready to get started?
            </h2>
            <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto">
              Join educators and businesses who trust Evaly for live test monitoring,
              instant results, and real-time insights.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/app">
                <Button size="lg" className="rounded-full">
                  Start for Free
                  <ArrowRightIcon />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" size="lg" className="rounded-full">
                  Contact Sales
                </Button>
              </Link>
            </div>

            <div className="mt-12 text-sm text-muted-foreground">
              No credit card required • Free during beta
            </div>
          </div>

          {/* Simple Footer Links */}
          <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {[
              { title: "Product", links: ["Features", "Pricing", "Security", "Roadmap"] },
              { title: "Company", links: ["About", "Careers", "Blog", "Contact"] },
              { title: "Resources", links: ["Documentation", "Help Center", "Community", "API"] },
              { title: "Legal", links: ["Privacy", "Terms", "Cookie Policy", "Licenses"] },
            ].map((column) => (
              <div key={column.title}>
                <h4 className="font-semibold mb-4">{column.title}</h4>
                <ul className="space-y-2">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-16 pt-8 border-t border-border/50 text-center text-sm text-muted-foreground">
            © 2024 Evaly. All rights reserved.
          </div>
        </div>
      </section>

    </MarketingLayout>
  );
}

export default HomePage;
