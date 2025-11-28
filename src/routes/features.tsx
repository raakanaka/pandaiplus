import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MarketingLayout, Section, SectionHeader } from "@/components/marketing";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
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
          "Explore all the powerful features of Evaly - AI question generation, multi-language support, real-time analytics, and more.",
      },
    ],
  }),
});

const mainFeatures = [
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
  },
  {
    icon: ChartBarIcon,
    title: "Real-time Analytics",
    description:
      "Monitor test progress live and get instant insights on participant performance and question effectiveness.",
    benefits: [
      "Live participant tracking",
      "Question-level analytics",
      "Performance distribution charts",
      "Identify knowledge gaps instantly",
    ],
  },
  {
    icon: ShieldCheckIcon,
    title: "Anti-cheating Measures",
    description:
      "Ensure test integrity with randomized questions, time limits, browser lockdown, and proctoring features.",
    benefits: [
      "Randomize question order",
      "Randomize answer options",
      "Set time limits per section",
      "Browser focus detection",
    ],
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

function FeaturesPage() {
  return (
    <MarketingLayout>
      {/* Hero */}
      <Section className="pt-16 pb-8">
        <div className="max-w-3xl">
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground mb-6">
            FEATURES
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-6">
            Everything you need to create
            <br />
            <span className="text-primary">better assessments</span>
          </h1>

          <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
            Powerful features designed to help you create, deliver, and analyze
            tests with confidence. From AI-powered question generation to
            real-time analytics.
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

      {/* Main Features */}
      <Section bordered>
        <SectionHeader
          title="Core Features"
          description="The essential tools that power your assessments"
        />

        <div className="space-y-16">
          {mainFeatures.map((feature, index) => (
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
                <div className="aspect-video bg-muted/50 rounded-lg border flex items-center justify-center">
                  <feature.icon className="h-16 w-16 text-muted-foreground/30" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Additional Features Grid */}
      <Section bordered variant="muted">
        <SectionHeader
          title="And much more..."
          description="Additional features to enhance your testing experience"
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {additionalFeatures.map((feature) => (
            <div
              key={feature.title}
              className="p-6 bg-background border rounded-lg"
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
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Ready to get started?
          </h2>
          <p className="text-muted-foreground mb-8">
            Create your first test in minutes. No credit card required.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/app">
              <Button size="lg">
                Start for Free
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/use-cases">
              <Button variant="outline" size="lg">
                Explore Use Cases
              </Button>
            </Link>
          </div>
        </div>
      </Section>
    </MarketingLayout>
  );
}
