import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { MarketingLayout } from "@/components/marketing";
import { Button } from "@/components/ui/button";
import { allDocs } from "content-collections";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { RocketLaunchIcon } from "@phosphor-icons/react/dist/csr/RocketLaunch";
import { PencilLineIcon } from "@phosphor-icons/react/dist/csr/PencilLine";
import { GearIcon } from "@phosphor-icons/react/dist/csr/Gear";
import { UsersThreeIcon } from "@phosphor-icons/react/dist/csr/UsersThree";
import { UserIcon } from "@phosphor-icons/react/dist/csr/User";
import { getSeoMeta } from "@/lib/seo";

// Category configuration with icons and order
const categoryConfig: Record<string, { icon: React.ComponentType<{ className?: string; weight?: "fill" | "regular" }>; order: number }> = {
  "Getting Started": { icon: RocketLaunchIcon, order: 1 },
  "Creating Tests": { icon: PencilLineIcon, order: 2 },
  "Test Management": { icon: GearIcon, order: 3 },
  "Administration": { icon: UsersThreeIcon, order: 4 },
  "For Participants": { icon: UserIcon, order: 5 },
};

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

export const Route = createFileRoute("/docs/")({
  component: DocsPage,
  head: () => getSeoMeta({
    title: "Documentation - Evaly",
    description: "Learn how to use Evaly with our comprehensive documentation and guides.",
    path: "/docs",
  }),
});

function DocsPage() {
  const docs = allDocs.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

  // Group docs by category
  const categoriesMap = docs.reduce(
    (acc, doc) => {
      const category = doc.category || "General";
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(doc);
      return acc;
    },
    {} as Record<string, typeof docs>
  );

  // Sort categories by configured order
  const sortedCategories = Object.entries(categoriesMap).sort(([a], [b]) => {
    const orderA = categoryConfig[a]?.order ?? 99;
    const orderB = categoryConfig[b]?.order ?? 99;
    return orderA - orderB;
  });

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
              Documentation
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-3xl md:text-4xl font-medium tracking-tight mb-4"
            >
              Learn how to use <span className="text-primary">Evaly</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground leading-relaxed"
            >
              Everything you need to know about creating, managing, and analyzing
              your assessments.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Docs List */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          {docs.length === 0 ? (
            <p className="text-muted-foreground text-center py-12">
              Documentation coming soon!
            </p>
          ) : (
            <motion.div
              className="space-y-12"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
            >
              {sortedCategories.map(([category, categoryDocs]) => {
                const config = categoryConfig[category];
                const Icon = config?.icon;

                return (
                  <motion.div key={category} variants={fadeInUp} transition={{ duration: 0.4 }}>
                    <h2 className="text-base font-medium mb-4 flex items-center gap-2">
                      {Icon && <Icon className="h-4 w-4 text-primary" weight="fill" />}
                      {category}
                    </h2>
                    <motion.div
                      className="grid gap-3 md:grid-cols-2"
                      variants={staggerContainer}
                    >
                      {categoryDocs.map((doc) => (
                        <motion.div key={doc.slug} variants={fadeInUp} transition={{ duration: 0.4 }}>
                          <Link
                            to="/docs/$slug"
                            params={{ slug: doc.slug }}
                            className="group block p-5 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-colors h-full"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="text-sm font-medium mb-1 group-hover:text-primary transition-colors">
                                  {doc.title}
                                </h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                  {doc.description}
                                </p>
                              </div>
                              <ArrowRightIcon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-0.5" />
                            </div>
                          </Link>
                        </motion.div>
                      ))}
                    </motion.div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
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
              Need Help?
            </h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Can't find what you're looking for? Our team is here to help.
            </p>

            <Link to="/contact">
              <Button className="rounded-full">
                Contact Support
                <ArrowRightIcon />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
}
