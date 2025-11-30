import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { MarketingLayout } from "@/components/marketing";
import { getSolutionBySlug, allSolutions } from "@/data/solutions";
import { getSeoMeta } from "@/lib/seo";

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

export const Route = createFileRoute("/solutions/$slug")({
  component: SolutionPage,
  loader: ({ params }) => {
    const solution = getSolutionBySlug(params.slug);
    if (!solution) {
      throw notFound();
    }
    // Only return serializable data - not the icon component
    return {
      slug: solution.slug,
      title: solution.title,
      shortTitle: solution.shortTitle,
      description: solution.description,
      longDescription: solution.longDescription,
      features: solution.features,
      benefits: solution.benefits,
    };
  },
  head: ({ loaderData }) => getSeoMeta({
    title: `${loaderData?.title || "Solution"} - Evaly Testing Platform`,
    description: loaderData?.longDescription || "",
    path: `/solutions/${loaderData?.slug}`,
  }),
});

function SolutionPage() {
  const loaderData = Route.useLoaderData();
  // Get the full solution with icon on the client side
  const solution = getSolutionBySlug(loaderData.slug)!;
  const Icon = solution.icon;

  // Get other solutions for navigation
  const otherSolutions = allSolutions
    .filter((s) => s.slug !== solution.slug)
    .slice(0, 3);

  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="pt-32 md:pt-40 pb-16 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <div className="grid lg:grid-cols-2 gap-10 items-start">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
            >
              <motion.div
                variants={fadeInUp}
                transition={{ duration: 0.4 }}
                className="flex items-center gap-3 mb-4"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Icon className="h-5 w-5" weight="fill" />
                </div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                  {loaderData.shortTitle}
                </span>
              </motion.div>

              <motion.h1
                variants={fadeInUp}
                transition={{ duration: 0.4 }}
                className="text-3xl md:text-4xl font-medium tracking-tight mb-4"
              >
                {loaderData.title}
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                transition={{ duration: 0.4 }}
                className="text-sm text-muted-foreground leading-relaxed mb-6"
              >
                {loaderData.longDescription}
              </motion.p>

              <motion.div
                variants={fadeInUp}
                transition={{ duration: 0.4 }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <Link to="/app">
                  <Button className="rounded-full">
                    Get Started Free
                    <ArrowRightIcon />
                  </Button>
                </Link>
                <Link to="/features">
                  <Button variant="outline" className="rounded-full">
                    See All Features
                  </Button>
                </Link>
              </motion.div>
            </motion.div>

            {/* Benefits Card */}
            <motion.div
              className="p-6 rounded-2xl border border-border/50 bg-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h3 className="text-sm font-medium mb-5">Why choose Evaly?</h3>
              <ul className="space-y-3">
                {loaderData.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <CheckCircleIcon className="h-4 w-4 text-primary shrink-0 mt-0.5" weight="fill" />
                    <span className="text-sm text-muted-foreground leading-relaxed">{benefit}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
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
              Key Features
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground mb-8"
            >
              Everything you need for {loaderData.shortTitle.toLowerCase()}
            </motion.p>

            <motion.div
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3"
              variants={staggerContainer}
            >
              {loaderData.features.map((feature) => (
                <motion.div
                  key={feature.title}
                  variants={fadeInUp}
                  transition={{ duration: 0.4 }}
                  className="p-5 rounded-2xl border border-border/50 bg-card"
                >
                  <h3 className="text-sm font-medium mb-2">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Other Solutions */}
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
              Explore other solutions
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground mb-8"
            >
              Find the perfect fit for your testing needs
            </motion.p>

            <motion.div
              className="grid sm:grid-cols-3 gap-3"
              variants={staggerContainer}
            >
              {otherSolutions.map((s) => (
                <motion.div key={s.slug} variants={fadeInUp} transition={{ duration: 0.4 }}>
                  <Link
                    to="/solutions/$slug"
                    params={{ slug: s.slug }}
                    className="group block p-4 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        <s.icon className="h-4 w-4" weight="fill" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium group-hover:text-primary transition-colors">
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
            </motion.div>

            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="mt-8 text-center"
            >
              <Link to="/solutions">
                <Button variant="outline" className="rounded-full">
                  View All Solutions
                  <ArrowRightIcon />
                </Button>
              </Link>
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
              Ready for {loaderData.shortTitle.toLowerCase()}?
            </h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Start testing today. No credit card required.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/app">
                <Button className="rounded-full">
                  Get Started Free
                  <ArrowRightIcon />
                </Button>
              </Link>
              <Link to="/pricing">
                <Button variant="outline" className="rounded-full">
                  View Pricing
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
