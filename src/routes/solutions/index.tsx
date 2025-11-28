import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { MarketingLayout, Section } from "@/components/marketing";
import { motion } from "motion/react";
import { solutionsByUserType, solutionsByUseCase } from "@/data/solutions";

export const Route = createFileRoute("/solutions/")({
  component: SolutionsPage,
  head: () => ({
    meta: [
      {
        title: "Solutions - Evaly Testing Platform",
      },
      {
        name: "description",
        content:
          "Explore Evaly solutions for educators, companies, training centers, and individuals. Find the right testing solution for your needs.",
      },
    ],
  }),
});

function SolutionsPage() {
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
            SOLUTIONS
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-6"
          >
            The right solution
            <br />
            <span className="text-muted-foreground">for every testing need</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-muted-foreground mb-8 max-w-2xl"
          >
            Whether you're an educator, enterprise team, or individual learner,
            Evaly adapts to your workflow with real-time monitoring and instant results.
          </motion.p>
        </div>
      </Section>

      {/* By User Type */}
      <Section bordered>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-xl font-semibold mb-2">By user type</h2>
          <p className="text-muted-foreground mb-8">
            Solutions tailored for who you are
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {solutionsByUserType.map((solution, index) => (
              <motion.div
                key={solution.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Link
                  to="/solutions/$slug"
                  params={{ slug: solution.slug }}
                  className="group block p-6 rounded-xl border bg-card hover:border-primary/50 hover:shadow-sm transition-all"
                >
                  <div className="p-2.5 rounded-lg bg-primary/10 w-fit mb-4">
                    <solution.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-medium mb-1 group-hover:text-primary transition-colors">
                    {solution.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {solution.description}
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </Section>

      {/* By Use Case */}
      <Section bordered variant="muted">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-xl font-semibold mb-2">By use case</h2>
          <p className="text-muted-foreground mb-8">
            Solutions designed for what you do
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {solutionsByUseCase.map((solution, index) => (
              <motion.div
                key={solution.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Link
                  to="/solutions/$slug"
                  params={{ slug: solution.slug }}
                  className="group block p-6 rounded-xl border bg-card hover:border-primary/50 hover:shadow-sm transition-all"
                >
                  <div className="p-2.5 rounded-lg bg-primary/10 w-fit mb-4">
                    <solution.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-medium mb-1 group-hover:text-primary transition-colors">
                    {solution.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {solution.description}
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </Section>

      {/* CTA */}
      <Section bordered>
        <div className="relative rounded-2xl bg-primary text-primary-foreground p-12 md:p-16 overflow-hidden">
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
