import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { MarketingLayout } from "@/components/marketing";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { LightningIcon } from "@phosphor-icons/react/dist/csr/Lightning";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { ChartLineIcon } from "@phosphor-icons/react/dist/csr/ChartLine";

// Reusable animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { TextLoop } from "@/components/ui/text-loop";
import { HomePagePreview } from "./home-page-preview";

export function HomePage() {

  return (
    <MarketingLayout>
      {/* Hero Section */}
      <section className="relative pt-16 pb-12 md:pt-48 md:pb-16 overflow-hidden bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-12">
            <div className="mb-4 text-sm font-medium text-muted-foreground">
              An Alternative to{' '}
              <TextLoop
                className="text-primary"
                interval={2.5}
                mode="wait"
                transition={{ duration: 0.4 }}
                variants={{
                  initial: { y: 15, opacity: 0, filter: 'blur(6px)' },
                  animate: { y: 0, opacity: 1, filter: 'blur(0px)' },
                  exit: { y: -15, opacity: 0, filter: 'blur(6px)' },
                }}
              >
                <span>Testportal</span>
                <span>Google Forms</span>
                <span>Typeform</span>
                <span>Kahoot</span>
                <span>ClassMarker</span>
                <span>ProProfs</span>
              </TextLoop>
            </div>

            <h1 className="text-5xl tracking-tighter leading-14 font-medium md:text-balance mb-6">
              Monitor tests live. <br className="hidden md:block" />
              Get results instantly.
            </h1>

            <p className="w-full max-w-md text-muted-foreground mb-8 leading-relaxed text-sm">
              Bring your assessments to life. Watch understanding happen in real-time,
              and give every student the feedback they deserve.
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
                  <PlayIcon weight="fill" />
                  See how it works
                </Button>
              </Link>
            </div>

            <div className="mt-6 flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <CheckCircleIcon className="h-3.5 w-3.5 text-primary" weight="fill" />
                <span>Free forever plan</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircleIcon className="h-3.5 w-3.5 text-primary" weight="fill" />
                <span>GDPR-compliant</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircleIcon className="h-3.5 w-3.5 text-primary" weight="fill" />
                <span>No credit card required</span>
              </div>
            </div>
          </div>

          {/* Interactive Hero Preview */}
          <HomePagePreview />
        </div>
      </section>



      {/* Transform your workflow Section -> Real-time Features */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16">
            <motion.div
              className="flex-1 space-y-5"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
            >
              <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                Real-time
              </motion.div>
              <motion.h2 variants={fadeInUp} transition={{ duration: 0.4 }} className="text-2xl md:text-3xl font-medium tracking-tight">
                Everything happens <br />
                <span className="text-muted-foreground">in real-time.</span>
              </motion.h2>
              <motion.p variants={fadeInUp} transition={{ duration: 0.4 }} className="text-sm text-muted-foreground leading-relaxed">
                No more refreshing. No more waiting. See everything as it happens,
                from the moment participants join to the instant they submit.
              </motion.p>

              <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="space-y-3">
                {[
                  "Live Monitoring Dashboard",
                  "Instant Auto-Grading",
                  "Real-time Proctoring",
                  "Presence Tracking"
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
                      <CheckCircleIcon className="w-3 h-3 text-primary" weight="fill" />
                    </div>
                    <span className="text-foreground/80 text-sm">{item}</span>
                  </div>
                ))}
              </motion.div>

              <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                <Link to="/features">
                  <Button variant="outline" className="rounded-full mt-2">
                    Explore Features
                    <ArrowRightIcon />
                  </Button>
                </Link>
              </motion.div>
            </motion.div>

            <div className="flex-1 w-full">
              <div className="relative rounded-xl border border-border/50 bg-muted/20 p-6 aspect-square md:aspect-[4/3] flex items-center justify-center">
                {/* Abstract UI Element */}
                <div className="w-full max-w-sm bg-card rounded-xl border border-border overflow-hidden">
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
                <div className="absolute -right-4 top-1/4 bg-card p-4 rounded-lg border border-border animate-bounce-slow">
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
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            {/* Large Card */}
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="md:col-span-2 rounded-2xl border border-border/50 bg-card p-6 md:p-8 relative overflow-hidden group">
              <div className="relative z-10">
                <h3 className="text-lg font-medium mb-3">AI Question Generation</h3>
                <p className="text-muted-foreground text-sm max-w-sm mb-6">
                  Generate questions automatically with AI. Multiple choice, essays, and more.
                  Save time on test creation.
                </p>
                <div className="flex items-center gap-2 text-primary font-medium cursor-pointer group-hover:gap-3 transition-all">
                  Try AI Generation <ArrowRightIcon />
                </div>
              </div>
              <div className="absolute right-0 bottom-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent" />
              <div className="absolute right-6 bottom-6 w-48 h-36 bg-background rounded-lg border border-border p-4 rotate-3 group-hover:rotate-0 transition-transform duration-500">
                <div className="flex items-end justify-between h-full gap-2">
                  <LightningIcon className="w-full h-full text-primary/20" />
                </div>
              </div>
            </motion.div>

            {/* Small Card 1 */}
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="rounded-2xl border border-border/50 bg-card p-5 flex flex-col justify-between group hover:border-primary/50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                <ShieldCheckIcon weight="fill" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-medium mb-1">Anti-Cheating</h3>
                <p className="text-muted-foreground text-xs">
                  Randomization, time limits, and monitoring to maintain test integrity.
                </p>
              </div>
            </motion.div>

            {/* Small Card 2 */}
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="rounded-2xl border border-border/50 bg-card p-5 flex flex-col justify-between group hover:border-primary/50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                <ClockIcon weight="fill" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-medium mb-1">Smart Scheduling</h3>
                <p className="text-muted-foreground text-xs">
                  Schedule tests in advance. Auto-publish results when ready.
                </p>
              </div>
            </motion.div>

            {/* Small Card 3 */}
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="rounded-2xl border border-border/50 bg-card p-5 flex flex-col justify-between group hover:border-primary/50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                <UsersIcon weight="fill" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-medium mb-1">Team Collaboration</h3>
                <p className="text-muted-foreground text-xs">
                  Share question banks and collaborate on tests with your team.
                </p>
              </div>
            </motion.div>

            {/* Small Card 4 */}
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="rounded-2xl border border-border/50 bg-card p-5 flex flex-col justify-between group hover:border-primary/50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                <ChartLineIcon weight="fill" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-medium mb-1">Instant Results</h3>
                <p className="text-muted-foreground text-xs">
                  Get automatic grading and detailed analytics as soon as tests are submitted.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Analyze your data Section */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container mx-auto px-4 md:px-6 text-center max-w-5xl">
          <motion.div
            className="max-w-2xl mx-auto mb-10"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
              Analytics
            </motion.div>
            <motion.h2 variants={fadeInUp} transition={{ duration: 0.4 }} className="text-2xl md:text-3xl font-medium tracking-tight mb-4">
              Live Analytics <br />
              <span className="text-muted-foreground">Instant Insights.</span>
            </motion.h2>
            <motion.p variants={fadeInUp} transition={{ duration: 0.4 }} className="text-sm text-muted-foreground">
              Watch trends emerge as responses come in. Identify patterns and insights immediately.
            </motion.p>
          </motion.div>

          <motion.div
            className="relative max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="relative rounded-xl border border-border bg-background overflow-hidden">
              {/* Browser Chrome */}
              <div className="h-9 border-b border-border flex items-center px-4 gap-2 bg-muted/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#FF5F57]" />
                  <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                  <div className="w-3 h-3 rounded-full bg-[#28CA41]" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="text-xs text-muted-foreground bg-background px-4 py-1 rounded-md border border-border">
                    evaly.io/app/tests/monitor
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 bg-muted/30">
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-medium text-left">Test Monitor</h3>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {[
                    { label: "In Progress", value: "18", sub: "Currently taking test" },
                    { label: "Completed", value: "42", sub: "Finished the test" },
                    { label: "Avg Progress", value: "68%", sub: "Average completion" },
                    { label: "Avg Time", value: "14m", sub: "Average duration" },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-secondary rounded-lg p-3 text-left">
                      <div className="text-[10px] text-muted-foreground mb-1">{stat.label}</div>
                      <div className="text-lg font-semibold">{stat.value}</div>
                      <div className="text-[9px] text-muted-foreground">{stat.sub}</div>
                    </div>
                  ))}
                </div>

                {/* Tabs */}
                <div className="flex gap-1 mb-4">
                  <div className="text-[10px] px-3 py-1.5 rounded-md bg-secondary font-medium">Overview</div>
                  <div className="text-[10px] px-3 py-1.5 rounded-md text-muted-foreground">Question Progress</div>
                </div>

                {/* Question Progress Card */}
                <div className="bg-background rounded-lg border border-border overflow-hidden">
                  {/* Controls */}
                  <div className="flex items-center justify-between p-3 border-b border-border">
                    <div className="text-[9px] px-3 py-1.5 rounded border border-border bg-muted/30 text-muted-foreground w-48">
                      Search by name or email...
                    </div>
                    <div className="text-[9px] px-2 py-1.5 rounded border border-border bg-background">Name (A-Z)</div>
                  </div>

                  {/* Legend */}
                  <div className="flex items-center gap-4 px-3 py-2 border-b border-border">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded border bg-green-100 border-green-300 dark:bg-green-950 dark:border-green-800" />
                      <span className="text-[9px] text-muted-foreground">Correct</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded border bg-red-100 border-red-300 dark:bg-red-950 dark:border-red-800" />
                      <span className="text-[9px] text-muted-foreground">Wrong</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded border bg-secondary border-secondary" />
                      <span className="text-[9px] text-muted-foreground">Unanswered</span>
                    </div>
                  </div>

                  {/* Grid Header */}
                  <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-muted/20">
                    <div className="w-28 shrink-0 text-[9px] text-muted-foreground">Participant</div>
                    <div className="flex gap-1 overflow-hidden">
                      {Array.from({ length: 30 }, (_, i) => (
                        <div key={i} className="w-7 shrink-0 text-center text-[8px] text-muted-foreground">Q{i + 1}</div>
                      ))}
                    </div>
                  </div>

                  {/* Grid Rows */}
                  {[
                    { name: "Sarah Chen", initials: "SC", color: "bg-blue-500", answers: ["c","c","c","c","c","c","c","c","w","c","c","c","c","c","c","w","c","c","c","c","c","w","c","c","c","c","w","c","c","c"] },
                    { name: "James Wilson", initials: "JW", color: "bg-green-500", answers: ["c","c","c","w","c","c","c","c","c","c","w","c","c","c","c","c","w","c","c","c","c","c","w","c","c","c","c","c","w","c"] },
                    { name: "Emily Davis", initials: "ED", color: "bg-purple-500", answers: ["c","c","w","c","c","c","w","c","c","c","c","c","w","c","c","c","c","w","c","c","c","c","w","c","c","c","c","c","c","w"] },
                    { name: "Michael Brown", initials: "MB", color: "bg-orange-500", answers: ["c","c","c","c","w","c","c","c","c","w","c","c","c","c","w","c","c","c","c","w","c","c","c","c","c","w","c","c","c","c"] },
                    { name: "Lisa Anderson", initials: "LA", color: "bg-pink-500", answers: ["c","w","c","c","c","c","c","w","c","c","c","c","c","w","c","c","c","c","c","w","c","c","c","c","c","c","w","c","c","c"] },
                    { name: "David Lee", initials: "DL", color: "bg-cyan-500", answers: ["c","c","c","c","c","w","c","c","c","c","c","w","c","c","c","c","c","w","c","c","c","c","c","c","w","c","c","c","c","c"] },
                    { name: "Anna Martinez", initials: "AM", color: "bg-red-500", answers: ["c","c","c","c","c","c","c","c","c","c","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u"] },
                    { name: "Tom Johnson", initials: "TJ", color: "bg-yellow-600", answers: ["c","c","w","c","c","c","c","c","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u","u"] },
                  ].map((p) => (
                    <div key={p.name} className="flex items-center gap-2 px-3 py-1.5 border-b border-border/50 hover:bg-muted/20">
                      <div className="w-28 shrink-0 flex items-center gap-2">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] text-white font-medium shrink-0 ${p.color}`}>
                          {p.initials}
                        </div>
                        <span className="text-[10px] font-medium truncate">{p.name}</span>
                      </div>
                      <div className="flex gap-1 overflow-hidden">
                        {p.answers.map((a, i) => (
                          <div
                            key={i}
                            className={`w-7 h-7 shrink-0 rounded border ${a === "c" ? "bg-green-100 border-green-300 dark:bg-green-950 dark:border-green-800" :
                              a === "w" ? "bg-red-100 border-red-300 dark:bg-red-950 dark:border-red-800" :
                                "bg-secondary border-secondary"
                              }`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Use Cases / Who It's For */}
      <section className="py-16 md:py-20 bg-muted/20">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="max-w-2xl mx-auto text-center mb-10"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.h2 variants={fadeInUp} transition={{ duration: 0.4 }} className="text-2xl md:text-3xl font-medium tracking-tight mb-4">
              Built for everyone
            </motion.h2>
            <motion.p variants={fadeInUp} transition={{ duration: 0.4 }} className="text-sm text-muted-foreground">
              Whether you're teaching students or training teams, Evaly adapts to your needs.
            </motion.p>
          </motion.div>

          <motion.div
            className="grid md:grid-cols-3 gap-4"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="p-5 rounded-2xl border border-border/50 bg-card">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                <LightningIcon weight="fill" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-medium mb-2">Teachers & Educators</h3>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Create engaging assessments, monitor student progress in real-time, and provide instant feedback.
              </p>
            </motion.div>

            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="p-5 rounded-2xl border border-border/50 bg-card">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                <UsersIcon weight="fill" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-medium mb-2">HR & Recruitment</h3>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Screen candidates efficiently with skills assessments and make data-driven hiring decisions.
              </p>
            </motion.div>

            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="p-5 rounded-2xl border border-border/50 bg-card">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                <CheckCircleIcon weight="fill" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-medium mb-2">Training Programs</h3>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Evaluate learning outcomes and measure knowledge retention across your organization.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Pricing / Beta Program */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="max-w-2xl mx-auto text-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
              Beta Program
            </motion.div>
            <motion.h2 variants={fadeInUp} transition={{ duration: 0.4 }} className="text-2xl md:text-3xl font-medium tracking-tight mb-4">
              Free during beta
            </motion.h2>
            <motion.p variants={fadeInUp} transition={{ duration: 0.4 }} className="text-sm text-muted-foreground mb-8">
              We're currently in beta. Sign up now and get full access to all features at no cost.
            </motion.p>
            <motion.div variants={fadeInUp} transition={{ duration: 0.4 }} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/app">
                <Button className="rounded-full">
                  Get Started Free
                  <ArrowRightIcon />
                </Button>
              </Link>
            </motion.div>
            <motion.p variants={fadeInUp} transition={{ duration: 0.4 }} className="text-xs text-muted-foreground mt-4">
              No credit card required • Early access to new features
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 md:py-20 bg-muted/20">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="max-w-2xl mx-auto">
            <motion.h2
              className="text-2xl md:text-3xl font-medium tracking-tight mb-8 text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.4 }}
            >
              Frequently asked questions
            </motion.h2>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
            >
              <Accordion type="single" collapsible className="space-y-2">
                <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <AccordionItem value="item-1" className="rounded-xl border border-border/50 bg-card px-5">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                      How does automatic grading work?
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-3">
                      Multiple choice and true/false questions are graded instantly. For essay questions, you can set up AI-assisted grading or manually review submissions.
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>

                <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <AccordionItem value="item-2" className="rounded-xl border border-border/50 bg-card px-5">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                      Can I review and regrade submissions?
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-3">
                      Yes. You can review any participant's answers, edit grades, add feedback, and regrade submissions at any time.
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>

                <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <AccordionItem value="item-3" className="rounded-xl border border-border/50 bg-card px-5">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                      Can I integrate with my LMS?
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-3">
                      We're working on LMS integrations. During beta, you can export results as CSV or PDF for easy import.
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>

                <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <AccordionItem value="item-4" className="rounded-xl border border-border/50 bg-card px-5">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                      Is my data secure?
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-3">
                      Yes. All data is encrypted in transit and at rest. We follow industry-standard security practices.
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>

                <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <AccordionItem value="item-5" className="rounded-xl border border-border/50 bg-card px-5">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                      What happens after the beta?
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-3">
                      Beta users will receive early access pricing. We'll notify you well in advance before any pricing changes.
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>

                <motion.div variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <AccordionItem value="item-6" className="rounded-xl border border-border/50 bg-card px-5">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-3">
                      How many tests can I create?
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-xs leading-relaxed pb-3">
                      During beta, there are no limits on tests, questions, or participants.
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              </Accordion>
            </motion.div>
          </div>
        </div>
      </section>



      {/* Footer CTA */}
      <section className="py-16 md:py-20 bg-muted/30 border-t border-border/50">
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
              Ready to get started?
            </h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Experience the power of real-time assessments with Evaly.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/app">
                <Button className="rounded-full">
                  Start for Free
                  <ArrowRightIcon />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" className="rounded-full">
                  Contact Sales
                </Button>
              </Link>
            </div>

            <div className="mt-6 text-xs text-muted-foreground">
              No credit card required • Free during beta
            </div>
          </motion.div>
        </div>
      </section>

    </MarketingLayout >
  );
}

export default HomePage;
