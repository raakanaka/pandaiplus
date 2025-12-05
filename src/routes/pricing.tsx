import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { TagIcon } from "@phosphor-icons/react/dist/csr/Tag";
import { MarketingLayout } from "@/components/marketing";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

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

import { getSeoMeta } from "@/lib/seo";

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
  head: () => getSeoMeta({
    title: "Pricing - Evaly",
    description: "Simple, transparent pricing. Start free and upgrade as you grow.",
    path: "/pricing",
  }),
});

const plans = [
  {
    name: "Free",
    description: "Perfect for getting started",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: [
      "All question types included",
      "10 AI question generations/mo",
      "25 test results/mo",
      "3 active tests",
      "10 concurrent participants",
      "1 team member",
      "10MB file upload limit",
    ],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Pro",
    description: "For growing teams and educators",
    monthlyPrice: 39,
    yearlyPrice: 390,
    features: [
      "All question types included",
      "250 AI question generations/mo",
      "500 test results/mo",
      "20 active tests",
      "200 concurrent participants",
      "5 team members",
      "50MB file upload limit",
      "AI analysis & insights",
    ],
    cta: "Get Started",
    popular: true,
  },
  {
    name: "Max",
    description: "For large organizations",
    monthlyPrice: 129,
    yearlyPrice: 1290,
    features: [
      "All question types included",
      "1,000 AI question generations/mo",
      "2,000 test results/mo",
      "100 active tests",
      "1,000 concurrent participants",
      "25 team members",
      "100MB file upload limit",
      "Advanced AI features",
    ],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Enterprise",
    description: "Custom solutions for your needs",
    monthlyPrice: null,
    yearlyPrice: null,
    features: [
      "All question types included",
      "Unlimited AI generations",
      "Unlimited test results",
      "Unlimited active tests",
      "Unlimited participants",
      "Unlimited team members",
      "Custom file upload limits",
      "SLA & dedicated support",
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

function PricingPage() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");

  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="pt-8 md:pt-24 pb-6 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="text-center max-w-2xl mx-auto"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4"
            >
              Pricing
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight mb-4"
            >
              Simple, transparent pricing
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground mb-8"
            >
              Start free and upgrade as you grow. No hidden fees.
            </motion.p>

            {/* Billing Toggle */}
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-1 p-1 rounded-full bg-muted border "
            >
              <button
                onClick={() => setBillingPeriod("monthly")}
                className={cn(
                  "px-4 py-2 text-xs font-medium rounded-full transition-colors",
                  billingPeriod === "monthly"
                    ? "bg-background border "
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingPeriod("yearly")}
                className={cn(
                  "px-4 py-2 text-xs font-medium rounded-full transition-colors",
                  billingPeriod === "yearly"
                    ? "bg-background border "
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Yearly
                <span className="ml-1.5 text-xs text-primary">Save 17%</span>
              </button>
            </motion.div>

            {/* Promo Code Box */}
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="mt-6"
            >
              <button
                onClick={() => {
                  navigator.clipboard.writeText("EVALY35");
                  toast.success("Promo code copied!");
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-primary/50 bg-primary/5 hover:bg-primary/10 transition-colors"
              >
                <TagIcon className="size-4 text-primary" weight="fill" />
                <span className="text-sm">
                  Use code <span className="font-semibold text-primary">EVALY35</span> for 35% off first 3 months
                </span>
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="pt-6 pb-12 md:pb-16 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {plans.map((plan) => {
              const price = billingPeriod === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
              const isCustomPricing = price === null;
              const monthlyEquivalent = billingPeriod === "yearly" && plan.yearlyPrice && plan.yearlyPrice > 0
                ? Math.round(plan.yearlyPrice / 12)
                : null;

              return (
                <motion.div
                  key={plan.name}
                  variants={fadeInUp}
                  transition={{ duration: 0.4 }}
                  className={cn(
                    "relative rounded-2xl border p-6 flex flex-col",
                    plan.popular
                      ? "border-primary bg-card"
                      : " bg-card"
                  )}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">
                        Most Popular
                      </span>
                    </div>
                  )}

                  <div className="mb-5">
                    <h2 className="text-base font-medium mb-1">{plan.name}</h2>
                    <p className="text-xs text-muted-foreground">{plan.description}</p>
                  </div>

                  <div className="mb-5">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-semibold">
                        {isCustomPricing ? "Custom" : `$${price}`}
                      </span>
                      {!isCustomPricing && price !== null && price > 0 && (
                        <span className="text-sm text-muted-foreground">
                          /{billingPeriod === "monthly" ? "mo" : "yr"}
                        </span>
                      )}
                    </div>
                    {monthlyEquivalent && (
                      <p className="text-xs text-muted-foreground mt-1">
                        ${monthlyEquivalent}/mo billed annually
                      </p>
                    )}
                    {isCustomPricing && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Tailored to your organization
                      </p>
                    )}
                  </div>

                  <div className="space-y-2.5 flex-1">
                    {plan.features.map((feature) => (
                      <div key={feature} className="flex items-start gap-2">
                        <CheckCircleIcon className="h-4 w-4 text-primary mt-0.5 shrink-0" weight="fill" />
                        <span className="text-xs text-muted-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <Link to={isCustomPricing ? "/contact" : "/app"} className="block mt-6">
                    <Button
                      className={cn(
                        "w-full rounded-full",
                        plan.popular && "bg-primary"
                      )}
                      variant={plan.popular ? "default" : "outline"}
                    >
                      {plan.cta}
                      <ArrowRightIcon />
                    </Button>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-center mb-10"
            >
              <h2 className="text-lg font-medium mb-2">Frequently Asked Questions</h2>
              <p className="text-sm text-muted-foreground">Common questions about pricing</p>
            </motion.div>

            <motion.div
              className="space-y-3"
              variants={staggerContainer}
            >
              <motion.div
                variants={fadeInUp}
                transition={{ duration: 0.4 }}
                className="rounded-2xl border  bg-card p-5"
              >
                <h3 className="text-sm font-medium mb-2">Can I try before I buy?</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Yes! Start with the free plan to explore all features. Upgrade when you need more.
                </p>
              </motion.div>

              <motion.div
                variants={fadeInUp}
                transition={{ duration: 0.4 }}
                className="rounded-2xl border  bg-card p-5"
              >
                <h3 className="text-sm font-medium mb-2">What happens when I hit my limits?</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  You'll get a notification. Upgrade anytime, or wait until next month when limits reset.
                </p>
              </motion.div>

              <motion.div
                variants={fadeInUp}
                transition={{ duration: 0.4 }}
                className="rounded-2xl border  bg-card p-5"
              >
                <h3 className="text-sm font-medium mb-2">How do payments work?</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Payments are processed through{" "}
                  <a href="https://polar.sh" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    Polar
                  </a>
                  . They handle billing, invoices, and refunds.
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-20 bg-background border-t ">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl">
          <motion.div
            className="max-w-2xl mx-auto text-center bg-card rounded-2xl p-6 md:p-8 border  relative overflow-hidden"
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
              No credit card required • Free plan available
            </div>
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
}
