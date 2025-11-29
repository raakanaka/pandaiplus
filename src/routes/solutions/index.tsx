import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { MarketingLayout } from "@/components/marketing";
import { solutionsByUserType, solutionsByUseCase } from "@/data/solutions";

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
              Solutions
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-3xl md:text-4xl font-medium tracking-tight mb-4"
            >
              The right solution <br />
              <span className="text-muted-foreground">for every testing need</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground max-w-lg leading-relaxed"
            >
              Whether you're an educator, enterprise team, or individual learner,
              Evaly adapts to your workflow with real-time monitoring and instant results.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* By User Type */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.h2
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-lg font-medium mb-2"
            >
              By user type
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground mb-8"
            >
              Solutions tailored for who you are
            </motion.p>

            <motion.div
              className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3"
              variants={staggerContainer}
            >
              {solutionsByUserType.map((solution) => (
                <motion.div key={solution.slug} variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <Link
                    to="/solutions/$slug"
                    params={{ slug: solution.slug }}
                    className="group block p-5 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-colors h-full"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                      <solution.icon className="h-5 w-5" weight="fill" />
                    </div>
                    <h3 className="text-sm font-medium mb-1 group-hover:text-primary transition-colors">
                      {solution.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {solution.description}
                    </p>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* By Use Case */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.h2
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-lg font-medium mb-2"
            >
              By use case
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground mb-8"
            >
              Solutions designed for what you do
            </motion.p>

            <motion.div
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3"
              variants={staggerContainer}
            >
              {solutionsByUseCase.map((solution) => (
                <motion.div key={solution.slug} variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <Link
                    to="/solutions/$slug"
                    params={{ slug: solution.slug }}
                    className="group block p-5 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-colors h-full"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                      <solution.icon className="h-5 w-5" weight="fill" />
                    </div>
                    <h3 className="text-sm font-medium mb-1 group-hover:text-primary transition-colors">
                      {solution.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {solution.description}
                    </p>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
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
              Create your first test in minutes. No credit card required.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/app">
                <Button className="rounded-full">
                  Get Started Free
                  <ArrowRightIcon />
                </Button>
              </Link>
              <Link to="/features">
                <Button variant="outline" className="rounded-full">
                  Explore Features
                </Button>
              </Link>
            </div>

            <div className="mt-6 text-xs text-muted-foreground">
              No credit card required • Free during beta
            </div>
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
}
