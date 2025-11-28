import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { MarketingLayout } from "@/components/marketing";
import { useState } from "react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
  head: () => ({
    meta: [
      {
        title: "Pricing - Evaly",
      },
      {
        name: "description",
        content:
          "Simple, transparent pricing. Start free and upgrade as you grow.",
      },
    ],
  }),
});

const plans = [
  {
    name: "Free",
    description: "Perfect for getting started",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: [
      "10 AI question generations/mo",
      "25 test results/mo",
      "3 active tests",
      "10 concurrent participants",
      "1 team member",
      "Real-time monitoring",
      "Basic analytics",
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
      "250 AI question generations/mo",
      "500 test results/mo",
      "20 active tests",
      "200 concurrent participants",
      "5 team members",
      "AI analysis & insights",
      "Priority support",
    ],
    cta: "Start Free Trial",
    popular: true,
  },
  {
    name: "Max",
    description: "For large organizations",
    monthlyPrice: 129,
    yearlyPrice: 1290,
    features: [
      "1,000 AI question generations/mo",
      "2,000 test results/mo",
      "100 active tests",
      "1,000 concurrent participants",
      "25 team members",
      "Advanced AI features",
      "Dedicated support",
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
      <section className="pt-24 pb-8 px-6">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground mb-4">
            PRICING
          </div>

          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Simple, transparent pricing
          </h1>

          <p className="text-muted-foreground mb-6">
            Start free and upgrade as you grow. No hidden fees.
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-muted">
            <button
              onClick={() => setBillingPeriod("monthly")}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-md transition-colors",
                billingPeriod === "monthly"
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod("yearly")}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-md transition-colors",
                billingPeriod === "yearly"
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Yearly
              <span className="ml-1.5 text-xs text-primary">Save 17%</span>
            </button>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-8 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const price = billingPeriod === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
            const monthlyEquivalent = billingPeriod === "yearly" && plan.yearlyPrice > 0
              ? Math.round(plan.yearlyPrice / 12)
              : null;

            return (
              <div
                key={plan.name}
                className={cn(
                  "relative border rounded-xl p-6",
                  plan.popular && "border-primary shadow-lg"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <h2 className="text-xl font-bold mb-1">{plan.name}</h2>
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                </div>

                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">
                      ${price === 0 ? "0" : price}
                    </span>
                    {price > 0 && (
                      <span className="text-muted-foreground">
                        /{billingPeriod === "monthly" ? "mo" : "yr"}
                      </span>
                    )}
                  </div>
                  {monthlyEquivalent && (
                    <p className="text-sm text-muted-foreground mt-1">
                      ${monthlyEquivalent}/mo billed annually
                    </p>
                  )}
                </div>

                <div className="space-y-3 mb-6">
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-2">
                      <CheckCircleIcon className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                <Link to="/app" className="block">
                  <Button
                    className={cn("w-full", plan.popular && "bg-primary")}
                    variant={plan.popular ? "default" : "outline"}
                  >
                    {plan.cta}
                    <ArrowRightIcon className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 px-6 border-t border-border/50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-xl font-bold mb-2">Frequently Asked Questions</h2>
            <p className="text-sm text-muted-foreground">Common questions about pricing</p>
          </div>

          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-1">Can I try before I buy?</h3>
              <p className="text-sm text-muted-foreground">
                Yes! Start with the free plan to explore all features. Upgrade when you need more.
              </p>
            </div>

            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-1">What happens when I hit my limits?</h3>
              <p className="text-sm text-muted-foreground">
                You'll get a notification. Upgrade anytime, or wait until next month when limits reset.
              </p>
            </div>

            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-1">How do payments work?</h3>
              <p className="text-sm text-muted-foreground">
                Payments are processed through{" "}
                <a href="https://polar.sh" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  Polar
                </a>
                . They handle billing, invoices, and refunds.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 px-6 border-t border-border/50 bg-muted/30">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-xl font-bold mb-3">
            Ready to get started?
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            Create your first test in minutes. No credit card required.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/app">
              <Button size="lg">
                Start for Free
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="lg">
                Contact Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
