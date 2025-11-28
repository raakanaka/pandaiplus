import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MarketingLayout, Section, SectionHeader } from "@/components/marketing";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { HeartIcon } from "@phosphor-icons/react/dist/csr/Heart";
import { LightbulbIcon } from "@phosphor-icons/react/dist/csr/Lightbulb";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { RocketIcon } from "@phosphor-icons/react/dist/csr/Rocket";
import { HandshakeIcon } from "@phosphor-icons/react/dist/csr/Handshake";
import { TargetIcon } from "@phosphor-icons/react/dist/csr/Target";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      {
        title: "About - Evaly Testing Platform",
      },
      {
        name: "description",
        content:
          "Learn about Evaly - our mission to make online assessments accessible, powerful, and easy to use.",
      },
    ],
  }),
});

const values = [
  {
    icon: HeartIcon,
    title: "User First",
    description:
      "Every feature we build starts with understanding the needs of educators, trainers, and learners.",
  },
  {
    icon: LightbulbIcon,
    title: "Simplicity",
    description:
      "Powerful doesn't mean complicated. We believe great software should be intuitive and easy to use.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Privacy & Security",
    description:
      "Your data belongs to you. We're committed to protecting your privacy and keeping your data secure.",
  },
  {
    icon: UsersIcon,
    title: "Customer Success",
    description:
      "Your success is our success. We're dedicated to helping you achieve your assessment goals.",
  },
  {
    icon: RocketIcon,
    title: "Continuous Improvement",
    description:
      "We're always learning and improving. Feedback from our customers drives our roadmap.",
  },
  {
    icon: HandshakeIcon,
    title: "Accessibility",
    description:
      "Quality education tools should be accessible to everyone, regardless of budget or location.",
  },
];

function AboutPage() {
  return (
    <MarketingLayout>
      {/* Hero */}
      <Section className="pt-16 pb-8">
        <div className="max-w-3xl">
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground mb-6">
            ABOUT US
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-6">
            Making assessments
            <br />
            <span className="text-primary">accessible to everyone</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-2xl">
            Evaly is a modern testing platform built to help educators,
            businesses, and organizations create, deliver, and analyze
            assessments with ease.
          </p>
        </div>
      </Section>

      {/* Mission */}
      <Section bordered>
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-muted-foreground mb-4">
              We believe that quality assessment tools shouldn't be locked behind
              expensive enterprise software or require a team of IT specialists
              to set up. Our mission is to democratize online testing by building
              powerful, user-friendly tools that are accessible to everyone.
            </p>
            <p className="text-muted-foreground mb-4">
              Whether you're a teacher creating a quiz for your students, an HR
              manager screening candidates, or a training center certifying
              professionals - you deserve tools that are powerful yet simple to
              use.
            </p>
            <p className="text-muted-foreground">
              That's why we're building Evaly with a focus on simplicity,
              reliability, and affordability. No complex setup, no hidden fees,
              just great software that helps you create better assessments.
            </p>
          </div>
          <div className="aspect-square bg-muted/50 rounded-lg border flex items-center justify-center">
            <TargetIcon className="h-24 w-24 text-muted-foreground/30" />
          </div>
        </div>
      </Section>

      {/* Values */}
      <Section bordered variant="muted">
        <SectionHeader
          title="Our Values"
          description="The principles that guide everything we do"
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {values.map((value) => (
            <div key={value.title} className="p-6 bg-background border rounded-lg">
              <value.icon className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">{value.title}</h3>
              <p className="text-sm text-muted-foreground">{value.description}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Why Evaly */}
      <Section bordered>
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-4">Why Evaly?</h2>
          <p className="text-muted-foreground mb-8">
            We built Evaly because we experienced the frustration of existing
            tools firsthand. Overly complex interfaces, expensive pricing, and
            poor user experience were the norm. We knew there had to be a better
            way.
          </p>
          <p className="text-muted-foreground mb-8">
            Today, Evaly powers assessments for educators, businesses, and
            organizations around the world. We're proud to help our customers
            save time, gain insights, and make better decisions through better
            assessments.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/pricing">
              <Button size="lg">
                View Pricing
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="lg">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </Section>

      {/* Contact CTA */}
      <Section bordered variant="muted">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-4">Get in Touch</h2>
          <p className="text-muted-foreground mb-8">
            Have questions, feedback, or partnership inquiries? We'd love to
            hear from you.
          </p>
          <Link to="/contact">
            <Button size="lg">
              Contact Us
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Section>
    </MarketingLayout>
  );
}
