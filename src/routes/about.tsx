import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { MarketingLayout } from "@/components/marketing";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { HeartIcon } from "@phosphor-icons/react/dist/csr/Heart";
import { LightbulbIcon } from "@phosphor-icons/react/dist/csr/Lightbulb";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { RocketIcon } from "@phosphor-icons/react/dist/csr/Rocket";
import { HandshakeIcon } from "@phosphor-icons/react/dist/csr/Handshake";
import { TargetIcon } from "@phosphor-icons/react/dist/csr/Target";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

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
      <section className="pt-32 md:pt-40 pb-16 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="max-w-2xl"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4"
            >
              About Us
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-3xl md:text-4xl font-medium tracking-tight mb-4"
            >
              Making assessments <br />
              <span className="text-primary">accessible to everyone</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground leading-relaxed"
            >
              Evaly is a modern testing platform built to help educators,
              businesses, and organizations create, deliver, and analyze
              assessments with ease.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="grid md:grid-cols-2 gap-10 items-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
              <h2 className="text-lg font-medium mb-4">Our Mission</h2>
              <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                <p>
                  We believe that quality assessment tools shouldn't be locked behind
                  expensive enterprise software or require a team of IT specialists
                  to set up. Our mission is to democratize online testing by building
                  powerful, user-friendly tools that are accessible to everyone.
                </p>
                <p>
                  Whether you're a teacher creating a quiz for your students, an HR
                  manager screening candidates, or a training center certifying
                  professionals - you deserve tools that are powerful yet simple to
                  use.
                </p>
                <p>
                  That's why we're building Evaly with a focus on simplicity,
                  reliability, and affordability. No complex setup, no hidden fees,
                  just great software that helps you create better assessments.
                </p>
              </div>
            </motion.div>
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="aspect-square bg-card rounded-2xl border border-border/50 flex items-center justify-center"
            >
              <TargetIcon className="h-20 w-20 text-muted-foreground/20" weight="fill" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="text-center mb-10">
              <h2 className="text-lg font-medium mb-2">Our Values</h2>
              <p className="text-sm text-muted-foreground">The principles that guide everything we do</p>
            </motion.div>

            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"
              variants={staggerContainer}
            >
              {values.map((value) => (
                <motion.div
                  key={value.title}
                  variants={fadeInUp}
                  transition={{ duration: 0.4 }}
                  className="p-5 rounded-2xl border border-border/50 bg-card"
                >
                  <value.icon className="h-5 w-5 text-primary mb-3" weight="fill" />
                  <h3 className="text-sm font-medium mb-2">{value.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{value.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Why Evaly */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="text-center max-w-2xl mx-auto"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.h2 variants={fadeInUp} transition={{ duration: 0.4 }} className="text-lg font-medium mb-4">
              Why Evaly?
            </motion.h2>
            <motion.p variants={fadeInUp} transition={{ duration: 0.4 }} className="text-sm text-muted-foreground mb-4 leading-relaxed">
              We built Evaly because we experienced the frustration of existing
              tools firsthand. Overly complex interfaces, expensive pricing, and
              poor user experience were the norm. We knew there had to be a better
              way.
            </motion.p>
            <motion.p variants={fadeInUp} transition={{ duration: 0.4 }} className="text-sm text-muted-foreground mb-8 leading-relaxed">
              Today, Evaly powers assessments for educators, businesses, and
              organizations around the world. We're proud to help our customers
              save time, gain insights, and make better decisions through better
              assessments.
            </motion.p>
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/pricing">
                <Button className="rounded-full">
                  View Pricing
                  <ArrowRightIcon />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" className="rounded-full">
                  Contact Us
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-20 bg-background border-t border-border/50">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="max-w-2xl mx-auto text-center bg-card rounded-2xl p-6 md:p-8 border border-border/50 relative overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/20 via-primary to-primary/20" />

            <h2 className="text-2xl md:text-3xl font-medium tracking-tight mb-4">
              Get in Touch
            </h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Have questions, feedback, or partnership inquiries? We'd love to hear from you.
            </p>

            <Link to="/contact">
              <Button className="rounded-full">
                Contact Us
                <ArrowRightIcon />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
}
