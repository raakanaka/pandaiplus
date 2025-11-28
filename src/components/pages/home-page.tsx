import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SquaresBackground } from "@/components/ui/squares-background";
import { BlurText } from "@/components/ui/blur-text";
import { MarketingLayout } from "@/components/marketing";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { BroadcastIcon } from "@phosphor-icons/react/dist/csr/Broadcast";
import { EyeIcon } from "@phosphor-icons/react/dist/csr/Eye";
import { PulseIcon } from "@phosphor-icons/react/dist/csr/Pulse";
import { UsersFourIcon } from "@phosphor-icons/react/dist/csr/UsersFour";

// Real-time focused features - the core value proposition
const realtimeFeatures = [
  {
    icon: BroadcastIcon,
    title: "Live Monitoring",
    description: "Watch participants take your test in real-time. See who's online, their progress, and time remaining.",
  },
  {
    icon: PulseIcon,
    title: "Instant Results",
    description: "Results appear the moment someone submits. No waiting, no refreshing. Just instant insights.",
  },
  {
    icon: EyeIcon,
    title: "Real-time Proctoring",
    description: "Monitor test-takers live. Detect tab switches, copy attempts, and suspicious activity as it happens.",
  },
  {
    icon: UsersFourIcon,
    title: "Presence Tracking",
    description: "Know exactly who's active on your test. See join times, completion status, and engagement levels.",
  },
];

// Additional powerful features
const features = [
  {
    icon: LightningIcon,
    title: "AI-Powered Questions",
    description: "Generate high-quality questions instantly. Multiple choice, essays, and more.",
  },
  {
    icon: ChartBarIcon,
    title: "Live Analytics",
    description: "Watch trends emerge as responses come in. Identify patterns and insights immediately.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Anti-Cheating",
    description: "Randomization, time limits, and monitoring to ensure test integrity.",
  },
  {
    icon: TranslateIcon,
    title: "Multi-Language",
    description: "Translate tests to any language with one click. Reach global audiences.",
  },
  {
    icon: UsersIcon,
    title: "Team Collaboration",
    description: "Share question banks, collaborate on tests, manage permissions together.",
  },
  {
    icon: ClockIcon,
    title: "Smart Scheduling",
    description: "Schedule tests in advance. Auto-publish results when ready.",
  },
];

const stats = [
  { value: "50K+", label: "Tests Created" },
  { value: "1M+", label: "Responses" },
  { value: "99.9%", label: "Uptime" },
  { value: "4.9/5", label: "Rating" },
];

export function HomePage() {
  return (
    <MarketingLayout>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden">
        {/* Animated Squares Background */}
        <div className="absolute inset-0">
          <SquaresBackground
            direction="diagonal"
            speed={0.3}
            squareSize={50}
            borderColor="rgba(0, 0, 0, 0.04)"
            hoverFillColor="rgba(0, 0, 0, 0.02)"
          />
        </div>
        {/* Gradient Orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-primary/3 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-6">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="animate-slide-up delay-0">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-8">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Real-time Assessment Platform</span>
              </div>
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
              <BlurText
                text="Monitor tests live."
                delay={50}
                className="block"
                animateBy="words"
                direction="bottom"
              />
              <BlurText
                text="Get results instantly."
                delay={50}
                className="block text-muted-foreground"
                animateBy="words"
                direction="bottom"
              />
            </h1>

            {/* Subheadline */}
            <p className="animate-slide-up delay-200 text-lg md:text-xl text-muted-foreground max-w-xl mb-8 leading-relaxed">
              See who's taking your test right now. Watch results come in live.
              The real-time assessment platform for educators and businesses.
            </p>

            {/* CTAs */}
            <div className="animate-slide-up delay-300 flex flex-col sm:flex-row gap-3 mb-12">
              <Link to="/app">
                <Button size="lg" className="btn-marketing h-12 px-6 text-base">
                  Start for Free
                  <ArrowRightIcon className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/features">
                <Button variant="outline" size="lg" className="h-12 px-6 text-base group">
                  <PlayIcon className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                  See How It Works
                </Button>
              </Link>
            </div>

            {/* Social Proof */}
            <div className="animate-slide-up delay-400 flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckIcon className="h-4 w-4 text-primary" weight="bold" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckIcon className="h-4 w-4 text-primary" weight="bold" />
                <span>Free during beta</span>
              </div>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="animate-scale-in delay-500 mt-16 md:mt-20">
            <div className="relative rounded-xl border bg-card shadow-2xl shadow-black/5 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
              <div className="relative aspect-[16/9] md:aspect-[2/1] flex items-center justify-center bg-muted/30">
                <div className="text-center p-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
                    <ChartBarIcon className="h-8 w-8 text-primary" />
                  </div>
                  <p className="text-muted-foreground">Dashboard Preview</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-border/50 bg-muted/20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <div key={stat.label} className={`text-center animate-slide-up delay-${i * 100}`}>
                <div className="text-3xl md:text-4xl font-bold tracking-tight mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real-time Section - The Hero Feature */}
      <section className="py-24 md:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Everything happens in real-time
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              No more refreshing. No more waiting. See everything as it happens,
              from the moment participants join to the instant they submit.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {realtimeFeatures.map((feature) => (
              <div
                key={feature.title}
                className="group relative p-6 rounded-xl border border-border/50 bg-card hover:border-primary/30 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 group-hover:bg-primary/15 transition-colors">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{feature.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Real-time Demo Preview */}
          <div className="mt-16">
            <div className="relative rounded-xl border border-border bg-card overflow-hidden">
              <div className="relative p-8 md:p-12">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                      </span>
                      <span className="text-sm font-medium">12 Active</span>
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">Final Exam - Mathematics</span>
                </div>

                {/* Mock participant list */}
                <div className="space-y-3">
                  {[
                    { name: "Sarah Johnson", progress: 85, status: "In Progress", time: "12:34" },
                    { name: "Michael Chen", progress: 100, status: "Submitted", time: "12:31" },
                    { name: "Emily Davis", progress: 42, status: "In Progress", time: "15:22" },
                  ].map((participant, i) => (
                    <div
                      key={participant.name}
                      className="flex items-center justify-between p-4 rounded-lg bg-muted/50 animate-slide-up"
                      style={{ animationDelay: `${i * 100}ms` }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                          {participant.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div className="font-medium text-sm">{participant.name}</div>
                          <div className="text-xs text-muted-foreground">{participant.time} remaining</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-24 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{ width: `${participant.progress}%` }}
                          />
                        </div>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                          participant.status === 'Submitted'
                            ? 'bg-primary/10 text-primary'
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {participant.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-6 border-t border-border/50 flex items-center justify-between text-sm text-muted-foreground">
                  <span>Average completion: 68%</span>
                  <span>3 submitted • 9 in progress</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 md:py-32 border-t border-border/50 bg-muted/20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/10 mb-6">
              <SparkleIcon className="h-3.5 w-3.5 text-primary" weight="fill" />
              <span className="text-xs font-medium">Powerful Features</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Plus everything else you need
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              AI-powered question generation, smart scheduling, multi-language support,
              and more to make assessment effortless.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="feature-card group p-6 rounded-xl"
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 mb-4 group-hover:bg-primary/15 transition-colors">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/features">
              <Button variant="outline" className="group">
                Explore All Features
                <ArrowRightIcon className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 md:py-32 bg-muted/30 border-y border-border/50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Get started in minutes
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Three simple steps to transform your assessment workflow.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {[
              {
                step: "01",
                title: "Create Your Test",
                description: "Build questions from scratch or use AI to generate them. Organize into sections, set scoring rules.",
              },
              {
                step: "02",
                title: "Share & Monitor",
                description: "Distribute test links to participants. Watch progress in real-time as responses come in.",
              },
              {
                step: "03",
                title: "Analyze Results",
                description: "Get automatic grading and detailed analytics. Export results and identify knowledge gaps.",
              },
            ].map((item, i) => (
              <div key={item.step} className="relative">
                {i < 2 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-px bg-border -translate-x-1/2" />
                )}
                <div className="text-6xl font-bold text-primary/10 mb-4">{item.step}</div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 md:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <div className="relative rounded-2xl bg-primary text-primary-foreground p-12 md:p-16 overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-grid-subtle opacity-10" />
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

            <div className="relative max-w-2xl">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
                Ready to get started?
              </h2>
              <p className="text-lg opacity-90 mb-8">
                Join educators and businesses who trust Evaly for live test monitoring,
                instant results, and real-time insights. Start for free today.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link to="/app">
                  <Button size="lg" variant="secondary" className="h-12 px-6 text-base">
                    Start for Free
                    <ArrowRightIcon className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/contact">
                  <Button size="lg" variant="ghost" className="h-12 px-6 text-base text-primary-foreground hover:bg-white/10">
                    Contact Sales
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </MarketingLayout>
  );
}

export default HomePage;
