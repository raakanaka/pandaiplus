import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { GraduationCapIcon } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { BookOpenIcon } from "@phosphor-icons/react/dist/csr/BookOpen";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { BroadcastIcon } from "@phosphor-icons/react/dist/csr/Broadcast";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { MarketingLayout, Section } from "@/components/marketing";
import { motion } from "motion/react";

export const Route = createFileRoute("/use-cases")({
  component: UseCasesPage,
  head: () => ({
    meta: [
      {
        title: "Use Cases - Evaly Testing Platform",
      },
      {
        name: "description",
        content:
          "Discover how educators, companies, training centers, and self-learners use Evaly for their testing needs.",
      },
    ],
  }),
});

const useCases = [
  {
    id: "educators",
    icon: GraduationCapIcon,
    title: "For Educators",
    subtitle: "Streamline classroom assessments and track student progress",
    description:
      "Whether you're running pop quizzes, midterms, or final exams, Evaly helps you create, distribute, and grade assessments efficiently while monitoring student progress in real-time.",
    features: [
      {
        icon: BroadcastIcon,
        title: "Live Classroom Monitoring",
        description:
          "Watch your students take tests in real-time. See who's started, their progress, and get notified when they submit.",
      },
      {
        icon: LightningIcon,
        title: "AI Question Generation",
        description:
          "Generate quiz questions from any topic in seconds. Create variations for different class sections to prevent copying.",
      },
      {
        icon: ChartBarIcon,
        title: "Instant Grading & Analytics",
        description:
          "Grades appear the moment students submit. Identify knowledge gaps with question-level analytics.",
      },
      {
        icon: ClockIcon,
        title: "Flexible Scheduling",
        description:
          "Schedule tests in advance with automatic start/end times. Set availability windows for makeup exams.",
      },
    ],
    benefits: [
      "Save hours on manual grading",
      "Identify struggling students early",
      "Create tests in minutes with AI",
      "Track class progress over time",
    ],
  },
  {
    id: "companies",
    icon: BuildingsIcon,
    title: "For Companies",
    subtitle: "Employee training, skills validation, and recruitment testing",
    description:
      "From onboarding assessments to compliance training, Evaly helps HR and L&D teams create standardized tests that scale across your organization.",
    features: [
      {
        icon: ShieldCheckIcon,
        title: "Secure Assessment Environment",
        description:
          "Anti-cheating measures including question randomization, time limits, and navigation warnings ensure test integrity.",
      },
      {
        icon: ChartBarIcon,
        title: "Skills Gap Analysis",
        description:
          "Visualize team performance with detailed analytics. Identify areas where additional training is needed.",
      },
      {
        icon: UsersIcon,
        title: "Team Collaboration",
        description:
          "Multiple team members can create and manage tests. Role-based permissions for HR, managers, and trainers.",
      },
      {
        icon: TranslateIcon,
        title: "Multi-language Support",
        description:
          "Translate tests to any language with AI. Perfect for global teams and international hiring.",
      },
    ],
    benefits: [
      "Standardize hiring assessments",
      "Track compliance training completion",
      "Reduce time-to-hire with screening tests",
      "Scale training across locations",
    ],
  },
  {
    id: "training-centers",
    icon: UsersIcon,
    title: "For Training Centers",
    subtitle: "Professional certification and course completion testing",
    description:
      "Manage certifications, track learner progress, and deliver professional assessments for your training programs.",
    features: [
      {
        icon: BroadcastIcon,
        title: "Real-time Exam Monitoring",
        description:
          "Proctor certification exams remotely. Monitor all participants from a single dashboard with live status updates.",
      },
      {
        icon: LightningIcon,
        title: "Question Bank Management",
        description:
          "Build reusable question libraries organized by course or certification. Randomize selections for each test.",
      },
      {
        icon: ChartBarIcon,
        title: "Certification Tracking",
        description:
          "Track who passed, when certificates expire, and send renewal reminders. Export reports for compliance.",
      },
      {
        icon: ClockIcon,
        title: "Scheduled Exam Windows",
        description:
          "Set specific exam dates and times. Automatic activation and deactivation for structured programs.",
      },
    ],
    benefits: [
      "Reduce administrative overhead",
      "Ensure exam integrity remotely",
      "Generate certificates automatically",
      "Track certification renewals",
    ],
  },
  {
    id: "self-learners",
    icon: BookOpenIcon,
    title: "For Self-Learners",
    subtitle: "Practice tests and personal knowledge tracking",
    description:
      "Create personal quizzes, practice for exams, and track your learning progress over time.",
    features: [
      {
        icon: LightningIcon,
        title: "AI-Powered Practice Tests",
        description:
          "Generate practice questions on any topic you're studying. Get instant feedback on your answers.",
      },
      {
        icon: ChartBarIcon,
        title: "Progress Tracking",
        description:
          "See your performance improve over time. Identify weak areas that need more study.",
      },
      {
        icon: ClockIcon,
        title: "Timed Practice Sessions",
        description:
          "Simulate real exam conditions with time limits. Build confidence before the actual test.",
      },
      {
        icon: TranslateIcon,
        title: "Study in Any Language",
        description:
          "Translate study materials and practice tests to your preferred language.",
      },
    ],
    benefits: [
      "Study smarter with AI-generated quizzes",
      "Track what you've mastered",
      "Prepare for exams effectively",
      "Learn at your own pace",
    ],
  },
];

function UseCasesPage() {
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
            USE CASES
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-6"
          >
            Built for how
            <br />
            <span className="text-muted-foreground">you actually work</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-muted-foreground mb-8 max-w-2xl"
          >
            From classroom quizzes to enterprise certifications, Evaly adapts to
            your specific testing needs with real-time monitoring and instant results.
          </motion.p>

          {/* Quick nav */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap gap-2"
          >
            {useCases.map((uc) => (
              <a
                key={uc.id}
                href={`#${uc.id}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:border-primary/50 hover:bg-muted/50 transition-colors text-sm"
              >
                <uc.icon className="h-4 w-4 text-primary" />
                {uc.title.replace("For ", "")}
              </a>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* Use Cases */}
      {useCases.map((useCase, index) => (
        <Section
          key={useCase.id}
          bordered
          variant={index % 2 === 1 ? "muted" : "default"}
          id={useCase.id}
          className="scroll-mt-20"
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="grid lg:grid-cols-2 gap-12 items-start"
          >
            {/* Left - Info */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-primary/10">
                  <useCase.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{useCase.title}</h2>
                  <p className="text-sm text-muted-foreground">{useCase.subtitle}</p>
                </div>
              </div>

              <p className="text-muted-foreground mb-8 leading-relaxed">
                {useCase.description}
              </p>

              {/* Benefits */}
              <div className="space-y-2 mb-8">
                {useCase.benefits.map((benefit) => (
                  <div key={benefit} className="flex items-center gap-2">
                    <CheckCircleIcon className="h-4 w-4 text-primary shrink-0" />
                    <span className="text-sm">{benefit}</span>
                  </div>
                ))}
              </div>

              <Link to="/app">
                <Button size="lg">
                  Get Started
                  <ArrowRightIcon className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>

            {/* Right - Features Grid */}
            <div className="grid sm:grid-cols-2 gap-4">
              {useCase.features.map((feature, featureIndex) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: featureIndex * 0.1 }}
                  className="p-4 rounded-lg border bg-card"
                >
                  <feature.icon className="h-5 w-5 text-primary mb-3" />
                  <h3 className="font-medium mb-1 text-sm">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </Section>
      ))}

      {/* CTA */}
      <Section bordered>
        <div className="relative rounded-2xl bg-primary text-primary-foreground p-12 md:p-16 overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:24px_24px]" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

          <div className="relative text-center max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Ready for your use case?
            </h2>
            <p className="opacity-90 mb-8">
              Start testing today. No credit card required.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/app">
                <Button size="lg" variant="secondary">
                  Get Started Free
                  <ArrowRightIcon className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/features">
                <Button
                  variant="ghost"
                  size="lg"
                  className="text-primary-foreground hover:bg-white/10"
                >
                  Explore Features
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </MarketingLayout>
  );
}
