import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MarketingLayout, Section, SectionHeader } from "@/components/marketing";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { PaletteIcon } from "@phosphor-icons/react/dist/csr/Palette";
import { ChartLineUpIcon } from "@phosphor-icons/react/dist/csr/ChartLineUp";
import { ShuffleIcon } from "@phosphor-icons/react/dist/csr/Shuffle";
import { DownloadIcon } from "@phosphor-icons/react/dist/csr/Download";
import { GlobeIcon } from "@phosphor-icons/react/dist/csr/Globe";
import { LockIcon } from "@phosphor-icons/react/dist/csr/Lock";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { BroadcastIcon } from "@phosphor-icons/react/dist/csr/Broadcast";
import { PulseIcon } from "@phosphor-icons/react/dist/csr/Pulse";
import { GridNineIcon } from "@phosphor-icons/react/dist/csr/GridNine";
import { ListBulletsIcon } from "@phosphor-icons/react/dist/csr/ListBullets";
import { cn } from "@/lib/utils";
import {
  DemoMonitoringOverview,
  DemoResultsOverview,
  DemoQuestionProgressGrid,
  DemoAIGeneration,
  DemoTranslation,
  DemoAntiCheating,
  DemoTeamCollab,
  DemoScheduling,
  DemoActivityLog,
} from "@/components/pages/landing-page-demos";

export const Route = createFileRoute("/features")({
  component: FeaturesPage,
  head: () => ({
    meta: [
      {
        title: "Features - Evaly Testing Platform",
      },
      {
        name: "description",
        content:
          "Real-time test monitoring, instant results, live proctoring, and AI-powered question generation. Everything you need for modern assessments.",
      },
    ],
  }),
});

// Real-time features - the core differentiator
const realtimeFeatures: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  benefits: string[];
  demoComponent?: "monitoring" | "results" | "questionGrid" | "antiCheating" | "activityLog";
}[] = [
  {
    icon: BroadcastIcon,
    title: "Live Monitoring Dashboard",
    description:
      "Watch participants take your test in real-time. See who's online, their progress, time remaining, and activity status as it happens.",
    benefits: [
      "See all active participants instantly",
      "Track progress section by section",
      "Monitor time elapsed per person",
      "Filter by status: In Progress / Completed",
    ],
    demoComponent: "monitoring",
  },
  {
    icon: PulseIcon,
    title: "Instant Auto-Grading",
    description:
      "Results appear the moment someone submits. No waiting, no manual grading delays. Watch scores populate your dashboard live.",
    benefits: [
      "Automatic score calculation",
      "Live leaderboard with rankings",
      "Real-time analytics refresh",
      "Export results to CSV anytime",
    ],
    demoComponent: "results",
  },
  {
    icon: GridNineIcon,
    title: "Question Progress Grid",
    description:
      "A GitHub-style contribution grid showing each participant's answers. See correct, wrong, and unanswered questions at a glance.",
    benefits: [
      "Color-coded answer status",
      "Sort by performance or progress",
      "Multi-section support",
      "Identify struggling participants",
    ],
    demoComponent: "questionGrid",
  },
  {
    icon: ListBulletsIcon,
    title: "Real-time Activity Log",
    description:
      "Track every action as it happens. See when participants join, complete sections, submit tests, and monitor organizer actions like pausing or extending time.",
    benefits: [
      "Live event tracking",
      "Search by participant name",
      "Filter by event type",
      "Track organizer actions",
    ],
    demoComponent: "activityLog",
  },
  {
    icon: ShieldCheckIcon,
    title: "Anti-Cheating Measures",
    description:
      "Keep your tests secure with randomization, time limits, and access controls. Multiple layers of protection built-in.",
    benefits: [
      "Randomize questions & answers",
      "Section time limits",
      "Password protection",
      "Navigation warning on exit",
    ],
    demoComponent: "antiCheating",
  },
];

const mainFeatures: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  benefits: string[];
  demoComponent?: "ai" | "translation" | "analytics" | "team" | "scheduling";
}[] = [
  {
    icon: LightningIcon,
    title: "AI Question Generation",
    description:
      "Generate high-quality questions instantly with AI. Create multiple choice, true/false, short answer, and essay questions in seconds.",
    benefits: [
      "Generate questions from any topic",
      "Create question variations automatically",
      "Refine and improve existing questions",
      "Support for multiple question types",
    ],
    demoComponent: "ai",
  },
  {
    icon: TranslateIcon,
    title: "Multi-language Support",
    description:
      "Translate your tests to any language with AI-powered translation. Reach global audiences without manual translation work.",
    benefits: [
      "Translate entire tests with one click",
      "Support for 50+ languages",
      "Preserve formatting and structure",
      "Edit translations as needed",
    ],
    demoComponent: "translation",
  },
  {
    icon: UsersIcon,
    title: "Team Collaboration",
    description:
      "Work together with your team. Share question banks, collaborate on tests, and manage permissions across your organization.",
    benefits: [
      "Invite team members",
      "Role-based permissions",
      "Shared question libraries",
      "Activity logging",
    ],
    demoComponent: "team",
  },
  {
    icon: ClockIcon,
    title: "Flexible Scheduling",
    description:
      "Schedule tests in advance with automatic activation and deactivation. Set availability windows for participants.",
    benefits: [
      "Schedule start and end times",
      "Auto-publish results",
      "Time zone support",
      "Recurring test schedules",
    ],
    demoComponent: "scheduling",
  },
];

const additionalFeatures = [
  {
    icon: PaletteIcon,
    title: "Custom Branding",
    description: "Add your logo and customize colors to match your brand identity.",
  },
  {
    icon: ChartLineUpIcon,
    title: "Detailed Reports",
    description: "Generate comprehensive reports with participant scores and analytics.",
  },
  {
    icon: ShuffleIcon,
    title: "Question Banks",
    description: "Build reusable question libraries and randomize selections.",
  },
  {
    icon: DownloadIcon,
    title: "Export Options",
    description: "Export results to CSV, PDF, or integrate with your tools via API.",
  },
  {
    icon: GlobeIcon,
    title: "Shareable Links",
    description: "Generate unique test links for easy distribution to participants.",
  },
  {
    icon: LockIcon,
    title: "Access Controls",
    description: "Password protection, email verification, and participant limits.",
  },
];

// Feature card with demo component
interface FeatureCardProps {
  feature: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    description: string;
    benefits: string[];
    demoComponent?: "monitoring" | "results" | "questionGrid" | "antiCheating" | "activityLog";
  };
  reversed?: boolean;
}

function FeatureCard({ feature, reversed = false }: FeatureCardProps) {
  const renderDemo = () => {
    switch (feature.demoComponent) {
      case "monitoring":
        return <DemoMonitoringOverview />;
      case "results":
        return <DemoResultsOverview />;
      case "questionGrid":
        return <DemoQuestionProgressGrid />;
      case "antiCheating":
        return <DemoAntiCheating />;
      case "activityLog":
        return <DemoActivityLog />;
      default:
        return (
          <div className="aspect-video bg-muted/50 rounded-lg border flex items-center justify-center">
            <feature.icon className="h-16 w-16 text-muted-foreground/30" />
          </div>
        );
    }
  };

  return (
    <div
      className={cn(
        "group grid gap-6 p-6 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-lg transition-all duration-300",
        "md:grid-cols-2 md:gap-8 md:p-8"
      )}
    >
      {/* Content */}
      <div className={cn("flex flex-col justify-center", reversed && "md:order-2")}>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 group-hover:bg-primary/15 transition-colors">
            <feature.icon className="h-5 w-5 text-primary" />
          </div>
          <h3 className="font-semibold text-xl">{feature.title}</h3>
        </div>
        <p className="text-muted-foreground mb-6 leading-relaxed">
          {feature.description}
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
          {feature.benefits.map((benefit) => (
            <li key={benefit} className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircleIcon className="h-4 w-4 text-primary shrink-0" />
              {benefit}
            </li>
          ))}
        </ul>
      </div>

      {/* Demo */}
      <div className={cn("rounded-lg overflow-hidden", reversed && "md:order-1")}>
        {renderDemo()}
      </div>
    </div>
  );
}

function FeaturesPage() {
  return (
    <MarketingLayout>
      {/* Hero */}
      <Section className="pt-24 md:pt-16 pb-8">
        <div className="max-w-3xl">
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground mb-4 md:mb-6">
            FEATURES
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4 md:mb-6">
            Everything you need to
            <br />
            <span className="text-muted-foreground">create better assessments</span>
          </h1>

          <p className="text-base md:text-lg text-muted-foreground mb-6 md:mb-8 max-w-2xl">
            Real-time monitoring, instant results, AI-powered questions, and
            all the tools you need to assess with confidence.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/app">
              <Button size="lg">
                Start for Free
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/pricing">
              <Button variant="outline" size="lg">
                View Pricing
              </Button>
            </Link>
          </div>
        </div>
      </Section>

      {/* Real-time Features - Hero Section */}
      <Section bordered>
        <SectionHeader
          title="Built for live monitoring"
          description="No more refreshing. No more waiting. Everything updates instantly."
        />

        <div className="space-y-6">
          {realtimeFeatures.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} reversed={index % 2 === 1} />
          ))}
        </div>
      </Section>

      {/* Main Features */}
      <Section bordered>
        <SectionHeader
          title="Core Features"
          description="The essential tools that power your assessments"
        />

        <div className="space-y-16">
          {mainFeatures.map((feature, index) => {
            const renderDemo = () => {
              switch (feature.demoComponent) {
                case "ai":
                  return <DemoAIGeneration />;
                case "translation":
                  return <DemoTranslation />;
                case "team":
                  return <DemoTeamCollab />;
                case "scheduling":
                  return <DemoScheduling />;
                default:
                  return (
                    <div className="aspect-video bg-muted/50 rounded-lg border flex items-center justify-center">
                      <feature.icon className="h-16 w-16 text-muted-foreground/30" />
                    </div>
                  );
              }
            };

            return (
              <div
                key={feature.title}
                className={`flex flex-col ${index % 2 === 1 ? "md:flex-row-reverse" : "md:flex-row"} gap-8 md:gap-12 items-start`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold">{feature.title}</h3>
                  </div>
                  <p className="text-muted-foreground mb-6">
                    {feature.description}
                  </p>
                  <ul className="space-y-2">
                    {feature.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-center gap-2 text-sm">
                        <CheckCircleIcon className="h-4 w-4 text-primary shrink-0" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex-1 w-full">
                  {renderDemo()}
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Additional Features Grid */}
      <Section bordered variant="muted">
        <SectionHeader
          title="And much more..."
          description="Additional features to enhance your testing experience"
          align="center"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {additionalFeatures.map((feature) => (
            <div
              key={feature.title}
              className="p-5 md:p-6 bg-background border rounded-lg"
            >
              <feature.icon className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* CTA */}
      <Section bordered>
        <div className="relative rounded-2xl border border-border p-6 sm:p-12 md:p-16 overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:24px_24px]" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

          <div className="relative text-center max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Ready to get started?
            </h2>
            <p className="opacity-90 mb-8">
              Create your first test in minutes. No credit card required.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/app">
                <Button size="lg" variant={"outline-solid"}>
                  Start for Free
                  <ArrowRightIcon className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/solutions">
                <Button variant="secondary" size="lg" >
                  Explore Solutions
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </MarketingLayout>
  );
}
