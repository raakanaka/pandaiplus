import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  MarketingLayout,
  Section,
  SectionHeader,
} from "@/components/marketing";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { TranslateIcon } from "@phosphor-icons/react/dist/csr/Translate";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { GraduationCapIcon } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { CertificateIcon } from "@phosphor-icons/react/dist/csr/Certificate";
import { ChalkboardTeacherIcon } from "@phosphor-icons/react/dist/csr/ChalkboardTeacher";
import { StarIcon } from "@phosphor-icons/react/dist/csr/Star";
import { QuotesIcon } from "@phosphor-icons/react/dist/csr/Quotes";

// Features data
const features = [
  {
    icon: LightningIcon,
    title: "AI Question Generation",
    description:
      "Generate high-quality questions instantly with AI. Create variations, translate, and refine with a single click.",
  },
  {
    icon: TranslateIcon,
    title: "Multi-language Support",
    description:
      "Translate your tests to any language. Reach global audiences without manual translation work.",
  },
  {
    icon: ChartBarIcon,
    title: "Real-time Analytics",
    description:
      "Monitor test progress live. Get instant insights on participant performance and question effectiveness.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Anti-cheating Measures",
    description:
      "Randomized questions, time limits, and proctoring features to ensure test integrity.",
  },
  {
    icon: UsersIcon,
    title: "Team Collaboration",
    description:
      "Work together with your team. Share question banks, collaborate on tests, manage permissions.",
  },
  {
    icon: ClockIcon,
    title: "Flexible Scheduling",
    description:
      "Schedule tests in advance. Set start/end times, time limits, and auto-publish results.",
  },
];

// How it works steps
const steps = [
  {
    number: "01",
    title: "Create Your Test",
    description:
      "Build questions from scratch or use AI to generate them. Organize into sections, set scoring rules.",
  },
  {
    number: "02",
    title: "Share & Monitor",
    description:
      "Distribute test links to participants. Watch progress in real-time, see who's taking the test.",
  },
  {
    number: "03",
    title: "Analyze Results",
    description:
      "Get automatic grading and detailed analytics. Export results, identify knowledge gaps.",
  },
];

// Use cases
const useCases = [
  {
    icon: GraduationCapIcon,
    title: "Educators",
    description: "Create quizzes, exams, and assessments for your students.",
    href: "/use-cases#educators",
  },
  {
    icon: BuildingsIcon,
    title: "Companies",
    description: "Screen candidates, train employees, certify skills.",
    href: "/use-cases#companies",
  },
  {
    icon: ChalkboardTeacherIcon,
    title: "Training Centers",
    description: "Deliver professional certifications and skill assessments.",
    href: "/use-cases#training-centers",
  },
  {
    icon: CertificateIcon,
    title: "Certifications",
    description: "Issue verifiable certificates upon test completion.",
    href: "/use-cases#certifications",
  },
];

// Testimonials (placeholder)
const testimonials = [
  {
    quote:
      "Evaly transformed how we assess our students. The AI question generation saves us hours of work.",
    author: "Sarah Johnson",
    role: "High School Teacher",
    company: "Lincoln High School",
  },
  {
    quote:
      "We use Evaly for all our technical interviews. The analytics help us make better hiring decisions.",
    author: "Michael Chen",
    role: "Head of Recruitment",
    company: "TechCorp Inc.",
  },
  {
    quote:
      "The real-time monitoring feature is a game-changer for our certification exams. Highly recommended!",
    author: "Emily Rodriguez",
    role: "Training Director",
    company: "Professional Academy",
  },
];

// Pricing preview
const plans = [
  {
    name: "Free",
    price: "$0",
    description: "For individuals and small teams",
    features: ["Up to 3 active tests", "25 results/month", "Basic analytics"],
    cta: "Get Started",
    href: "/app",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$29",
    description: "For growing teams",
    features: [
      "Unlimited active tests",
      "1,000 results/month",
      "Advanced analytics",
      "AI features",
    ],
    cta: "Start Free Trial",
    href: "/app",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "For large organizations",
    features: [
      "Unlimited everything",
      "Custom branding",
      "SSO & API access",
      "Dedicated support",
    ],
    cta: "Contact Sales",
    href: "/contact",
    highlighted: false,
  },
];

// Trusted by logos (placeholder)
const trustedBy = [
  "Company A",
  "Company B",
  "Company C",
  "Company D",
  "Company E",
];

export function HomePage() {
  return (
    <MarketingLayout>
      {/* Hero Section */}
      <Section className="pt-20 md:pt-32 pb-16">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-muted/50 mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="text-sm font-medium">
              Now in Public Beta - Free to use
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            The modern platform for
            <br />
            <span className="text-primary">online assessments</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Create, distribute, and analyze tests with ease. Built for
            educators, trainers, and HR teams who want powerful features without
            the complexity.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/app">
              <Button size="lg" className="h-12 px-8">
                Start for Free
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a href="/features">
              <Button variant="outline" size="lg" className="h-12 px-8">
                See Features
              </Button>
            </a>
          </div>

          <p className="text-sm text-muted-foreground mt-4">
            No credit card required. Free forever plan available.
          </p>
        </div>
      </Section>

      {/* Trusted By Section */}
      <Section className="py-12 border-y border-border">
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-8">
            Trusted by educators and businesses worldwide
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16 opacity-50">
            {trustedBy.map((company) => (
              <div
                key={company}
                className="text-lg font-semibold text-muted-foreground"
              >
                {company}
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Features Section */}
      <Section>
        <SectionHeader
          badge="FEATURES"
          title="Everything you need to create better assessments"
          description="Powerful features that help you create, deliver, and analyze tests with confidence."
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group p-6 border rounded-lg hover:border-primary/50 hover:bg-muted/30 transition-all"
            >
              <feature.icon className="h-10 w-10 text-primary mb-4" />
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <a href="/features">
            <Button variant="outline">
              View All Features
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Button>
          </a>
        </div>
      </Section>

      {/* How It Works Section */}
      <Section bordered variant="muted">
        <SectionHeader
          badge="HOW IT WORKS"
          title="Get started in minutes"
          description="Three simple steps to transform your assessment workflow."
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step) => (
            <div key={step.number} className="text-center">
              <div className="w-14 h-14 rounded-full border-2 border-primary flex items-center justify-center mx-auto mb-4">
                <span className="text-lg font-bold text-primary">
                  {step.number}
                </span>
              </div>
              <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
              <p className="text-muted-foreground text-sm">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* Use Cases Section */}
      <Section>
        <SectionHeader
          badge="USE CASES"
          title="Built for everyone who needs assessments"
          description="Whether you're teaching, hiring, or training - Evaly adapts to your needs."
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {useCases.map((useCase) => (
            <a
              key={useCase.title}
              href={useCase.href}
              className="group p-6 border rounded-lg hover:border-primary/50 hover:bg-muted/30 transition-all"
            >
              <useCase.icon className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">
                {useCase.title}
              </h3>
              <p className="text-muted-foreground text-sm">
                {useCase.description}
              </p>
            </a>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link to="/use-cases">
            <Button variant="outline">
              Explore All Use Cases
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Section>

      {/* Testimonials Section */}
      <Section bordered variant="muted">
        <SectionHeader
          badge="TESTIMONIALS"
          title="Loved by educators and teams"
          description="See what our users have to say about their experience with Evaly."
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="p-6 bg-background border rounded-lg">
              <QuotesIcon className="h-8 w-8 text-primary/30 mb-4" />
              <p className="text-sm mb-6">{testimonial.quote}</p>
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <StarIcon
                    key={i}
                    className="h-4 w-4 text-yellow-500"
                    weight="fill"
                  />
                ))}
              </div>
              <div>
                <p className="font-semibold text-sm">{testimonial.author}</p>
                <p className="text-xs text-muted-foreground">
                  {testimonial.role}, {testimonial.company}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Pricing Preview Section */}
      <Section>
        <SectionHeader
          badge="PRICING"
          title="Simple, transparent pricing"
          description="Choose the plan that's right for you. All plans include core features."
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`p-6 border rounded-lg ${
                plan.highlighted
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : ""
              }`}
            >
              {plan.highlighted && (
                <div className="text-xs font-medium text-primary mb-2">
                  MOST POPULAR
                </div>
              )}
              <h3 className="font-semibold text-lg">{plan.name}</h3>
              <div className="mt-2 mb-4">
                <span className="text-3xl font-bold">{plan.price}</span>
                {plan.price !== "Custom" && (
                  <span className="text-muted-foreground">/month</span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                {plan.description}
              </p>
              <ul className="space-y-2 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <CheckCircleIcon className="h-4 w-4 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link to={plan.href} className="block">
                <Button
                  variant={plan.highlighted ? "default" : "outline"}
                  className="w-full"
                >
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link
            to="/pricing"
            className="text-sm text-primary hover:underline inline-flex items-center gap-1"
          >
            View full pricing details
            <ArrowRightIcon className="h-3 w-3" />
          </Link>
        </div>
      </Section>

      {/* Final CTA Section */}
      <Section bordered variant="muted">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to transform your assessments?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of educators and businesses who trust Evaly for their
            testing needs. Get started for free today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/app">
              <Button size="lg" className="h-12 px-8">
                Start for Free
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a href="/contact">
              <Button variant="outline" size="lg" className="h-12 px-8">
                Contact Sales
              </Button>
            </a>
          </div>
        </div>
      </Section>
    </MarketingLayout>
  );
}

export default HomePage;
