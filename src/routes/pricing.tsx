import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { MarketingLayout, Section } from "@/components/marketing";

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
  head: () => ({
    meta: [
      {
        title: "Pricing - Evaly Testing Platform",
      },
      {
        name: "description",
        content:
          "Simple, transparent pricing for Evaly testing platform. Free during alpha with no hidden fees.",
      },
    ],
  }),
});

function PricingPage() {
  return (
    <MarketingLayout maxWidth="4xl">
      {/* Hero */}
      <Section className="pt-16 pb-8">
        <div className="space-y-6">
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground">
            PRICING
          </div>

          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Simple, transparent
            <br />
            <span className="text-primary">pricing</span>
          </h1>

          <p className="text-muted-foreground max-w-xl">
            Free during alpha. No hidden fees.
            <br />
            Pay only for what you need when we launch.
          </p>
        </div>
      </Section>

      {/* Pricing Cards */}
      <Section bordered className="py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Alpha (Current) */}
          <div className="border rounded-lg p-6">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold">alpha</h2>
                <div className="inline-block border border-primary px-2 py-1 text-xs text-primary rounded">
                  CURRENT
                </div>
              </div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-3xl font-bold">free</span>
              </div>
              <p className="text-sm text-muted-foreground">
                full access during alpha testing
              </p>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-primary" />
                <span className="text-sm">unlimited tests</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-primary" />
                <span className="text-sm">unlimited participants</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-primary" />
                <span className="text-sm">question banks</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-primary" />
                <span className="text-sm">real-time analytics</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-primary" />
                <span className="text-sm">csv exports</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-primary" />
                <span className="text-sm">email support</span>
              </div>
            </div>

            <Link to="/app" className="block">
              <Button className="w-full">
                start testing now
                <ArrowRightIcon className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>

          {/* Future Plans */}
          <div className="border rounded-lg p-6 opacity-75">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold">future plans</h2>
                <div className="inline-block border px-2 py-1 text-xs text-muted-foreground rounded">
                  COMING SOON
                </div>
              </div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-3xl font-bold text-muted-foreground">
                  tbd
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                pricing will be announced before beta
              </p>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  everything in alpha
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  priority support
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  advanced integrations
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  custom branding
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  sla guarantees
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  dedicated support
                </span>
              </div>
            </div>

            <Button disabled className="w-full">
              coming soon
            </Button>
          </div>
        </div>
      </Section>

      {/* FAQ */}
      <Section bordered className="py-16">
        <div className="mb-10">
          <h2 className="text-2xl font-bold mb-2">frequently asked</h2>
          <p className="text-muted-foreground">common pricing questions</p>
        </div>

        <div className="space-y-6">
          <div className="border rounded-lg p-4">
            <h3 className="font-bold mb-2">how long is alpha free?</h3>
            <p className="text-sm text-muted-foreground">
              Alpha is free until we reach beta status. We'll announce pricing
              at least 30 days before any charges begin.
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-bold mb-2">
              will there be a free tier?
            </h3>
            <p className="text-sm text-muted-foreground">
              Yes, we're planning to offer a free tier with basic features for
              individuals and small teams.
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-bold mb-2">what happens to my data?</h3>
            <p className="text-sm text-muted-foreground">
              Your data is yours. You can export your tests and results anytime.
              We'll never sell your data.
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-bold mb-2">can I cancel anytime?</h3>
            <p className="text-sm text-muted-foreground">
              Absolutely. No long-term contracts. Cancel your subscription at
              any time and keep access until the end of your billing period.
            </p>
          </div>
        </div>
      </Section>
    </MarketingLayout>
  );
}
