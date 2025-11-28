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
import { BroadcastIcon } from "@phosphor-icons/react/dist/csr/Broadcast";
import { PulseIcon } from "@phosphor-icons/react/dist/csr/Pulse";
import { GridNineIcon } from "@phosphor-icons/react/dist/csr/GridNine";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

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
const realtimeFeatures = [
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
    video: "/videos/live-monitoring.mp4",
    poster: "/videos/live-monitoring-thumb.jpg",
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
    video: "/videos/instant-results.mp4",
    poster: "/videos/instant-results-thumb.jpg",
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
    video: "/videos/question-grid.mp4",
    poster: "/videos/question-grid-thumb.jpg",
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
    video: "/videos/anti-cheating.mp4",
    poster: "/videos/anti-cheating-thumb.jpg",
  },
];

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

// Feature card with embedded video
interface FeatureCardProps {
  feature: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    description: string;
    benefits: string[];
    video: string;
    poster: string;
  };
  reversed?: boolean;
}

function FeatureCard({ feature, reversed = false }: FeatureCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => { });
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5 }}
      className={cn(
        "group grid gap-6 p-6 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-lg transition-all duration-300",
        "md:grid-cols-2 md:gap-8 md:p-8"
      )}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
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
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
          {feature.benefits.map((benefit) => (
            <li key={benefit} className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircleIcon className="h-4 w-4 text-primary shrink-0" />
              {benefit}
            </li>
          ))}
        </ul>
      </div>

      {/* Video */}
      <div className={cn("relative aspect-video rounded-lg overflow-hidden bg-muted", reversed && "md:order-1")}>
        <video
          ref={videoRef}
          src={feature.video}
          poster={feature.poster}
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
        {/* Play indicator overlay */}
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity duration-300",
            isHovered ? "opacity-0" : "opacity-100"
          )}
        >
          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
            <svg
              className="w-5 h-5 text-primary ml-0.5"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function FeaturesPage() {
  return (
    <MarketingLayout>
      {/* Hero */}
      <Section className="pt-16 pb-8">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-block border px-3 py-1 text-xs text-muted-foreground mb-6"
          >
            FEATURES
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-6"
          >
            Everything you need to
            <br />
            <span className="text-muted-foreground">create better assessments</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-muted-foreground mb-8 max-w-2xl"
          >
            Real-time monitoring, instant results, AI-powered questions, and
            all the tools you need to assess with confidence.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4"
          >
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
          </motion.div>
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
        <div className="relative rounded-2xl border border-border p-12 md:p-16 overflow-hidden">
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
              <Link to="/use-cases">
                <Button variant="secondary" size="lg" >
                  Explore Use Cases
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </MarketingLayout>
  );
}
