import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { MarketingLayout, Section } from "@/components/marketing";
import { motion } from "motion/react";
import { getSolutionBySlug, allSolutions } from "@/data/solutions";

export const Route = createFileRoute("/solutions/$slug")({
  component: SolutionPage,
  loader: ({ params }) => {
    const solution = getSolutionBySlug(params.slug);
    if (!solution) {
      throw notFound();
    }
    return { solution };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.solution?.title || "Solution"} - Evaly Testing Platform`,
      },
      {
        name: "description",
        content: loaderData?.solution?.longDescription || "",
      },
    ],
  }),
});

function SolutionPage() {
  const { solution } = Route.useLoaderData();
  const Icon = solution.icon;

  // Get other solutions for navigation
  const otherSolutions = allSolutions
    .filter((s) => s.slug !== solution.slug)
    .slice(0, 3);

  return (
    <MarketingLayout>
      {/* Hero */}
      <Section className="pt-16 pb-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-3 mb-6"
            >
              <div className="p-3 rounded-xl bg-primary/10">
                <Icon className="h-6 w-6 text-primary" />
              </div>
              <span className="text-sm text-muted-foreground uppercase tracking-wider">
                {solution.shortTitle}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-6"
            >
              {solution.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg text-muted-foreground mb-8"
            >
              {solution.longDescription}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link to="/app">
                <Button size="lg">
                  Get Started Free
                  <ArrowRightIcon className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/features">
                <Button variant="outline" size="lg">
                  See All Features
                </Button>
              </Link>
            </motion.div>
          </div>

          {/* Benefits Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="p-8 rounded-2xl border bg-card"
          >
            <h3 className="font-semibold mb-6">Why choose Evaly?</h3>
            <ul className="space-y-4">
              {solution.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <CheckCircleIcon className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{benefit}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </Section>

      {/* Features */}
      <Section bordered variant="muted">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-2xl font-bold mb-2">Key Features</h2>
          <p className="text-muted-foreground mb-10">
            Everything you need for {solution.shortTitle.toLowerCase()}
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {solution.features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="p-6 rounded-xl border bg-card"
              >
                <h3 className="font-medium mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </Section>

      {/* Other Solutions */}
      <Section bordered>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-xl font-semibold mb-2">Explore other solutions</h2>
          <p className="text-muted-foreground mb-8">
            Find the perfect fit for your testing needs
          </p>

          <div className="grid sm:grid-cols-3 gap-4">
            {otherSolutions.map((s, index) => (
              <motion.div
                key={s.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Link
                  to="/solutions/$slug"
                  params={{ slug: s.slug }}
                  className="group block p-5 rounded-xl border bg-card hover:border-primary/50 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <s.icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-medium text-sm group-hover:text-primary transition-colors">
                        {s.title}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {s.description}
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Link to="/solutions">
              <Button variant="outline">
                View All Solutions
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </Link>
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
              Ready for {solution.shortTitle.toLowerCase()}?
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
              <Link to="/pricing">
                <Button
                  variant="ghost"
                  size="lg"
                  className="text-primary-foreground hover:bg-white/10"
                >
                  View Pricing
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </MarketingLayout>
  );
}
