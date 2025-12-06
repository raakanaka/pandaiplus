import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { MinusIcon } from "@phosphor-icons/react/dist/csr/Minus";
import { MarketingLayout, Section, SectionHeader } from "@/components/marketing";
import {
  solutionsByUserType,
  solutionsByUseCase,
  platformFeatures,
  allSolutions,
  getFeatureSupportSummary,
  type Solution,
} from "@/data/solutions";
import { getSeoMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/solutions/")({
  component: SolutionsPage,
  head: () =>
    getSeoMeta({
      title: "Solutions - Evaly Testing Platform",
      description:
        "Explore Evaly solutions for educators, companies, training centers, and individuals. Find the right testing solution for your needs.",
      path: "/solutions",
    }),
});

function SolutionCard({ solution }: { solution: Solution }) {
  const Icon = solution.icon;
  const { full, partial } = getFeatureSupportSummary(solution);

  return (
    <Link
      to="/solutions/$slug"
      params={{ slug: solution.slug }}
      className="group relative flex flex-col rounded-2xl border bg-card p-6 transition-all duration-300 hover:shadow-lg hover:border-primary/30"
    >
      {/* Icon and Title */}
      <div className="flex items-start gap-4 mb-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 transition-transform group-hover:scale-110">
          <Icon className="h-6 w-6 text-primary" weight="duotone" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
            {solution.title}
          </h3>
          <p className="text-sm text-muted-foreground">{solution.description}</p>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-1">
        {solution.longDescription}
      </p>

      {/* Feature support indicator */}
      <div className="flex items-center justify-between pt-4 border-t">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {full} features
          </span>
          {partial > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {partial} partial
            </span>
          )}
        </div>
        <ArrowRightIcon className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
      </div>
    </Link>
  );
}

function SolutionsPage() {
  return (
    <MarketingLayout>
      {/* Hero */}
      <Section className="pt-24 md:pt-32 pb-12">
        <div className="max-w-3xl">
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground mb-4 md:mb-6">
            SOLUTIONS
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4 md:mb-6">
            Built for how you work
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl leading-relaxed">
            Whether you're an educator grading exams, a company screening candidates, or a learner
            preparing for tests—Evaly adapts to your workflow with the features you need.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/app">
              <Button size="lg">
                Get Started Free
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/features">
              <Button variant="outline" size="lg">
                View All Features
              </Button>
            </Link>
          </div>
        </div>
      </Section>

      {/* By User Type */}
      <Section bordered>
        <SectionHeader
          title="Solutions by role"
          description="Find the perfect fit based on who you are"
        />
        <div className="grid sm:grid-cols-2 gap-6">
          {solutionsByUserType.map((solution) => (
            <SolutionCard key={solution.slug} solution={solution} />
          ))}
        </div>
      </Section>

      {/* By Use Case */}
      <Section bordered variant="muted">
        <SectionHeader
          title="Solutions by use case"
          description="Choose based on what you need to accomplish"
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {solutionsByUseCase.map((solution) => (
            <SolutionCard key={solution.slug} solution={solution} />
          ))}
        </div>
      </Section>

      {/* Feature Comparison Matrix */}
      <Section bordered>
        <SectionHeader
          title="Feature comparison"
          description="See which features are available for each solution"
        />

        <div className="overflow-x-auto -mx-6 px-6">
          <div className="inline-block min-w-full align-middle">
            <table className="min-w-full border-separate border-spacing-0">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 bg-background border-b px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                    Feature
                  </th>
                  {allSolutions.map((solution) => (
                    <th
                      key={solution.slug}
                      className="border-b px-3 py-3 text-center min-w-[100px]"
                    >
                      <Link
                        to="/solutions/$slug"
                        params={{ slug: solution.slug }}
                        className="group flex flex-col items-center gap-1.5 hover:opacity-80 transition-opacity"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                          <solution.icon className="h-4 w-4 text-primary" weight="duotone" />
                        </div>
                        <span className="text-xs font-medium text-foreground">
                          {solution.shortTitle}
                        </span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {platformFeatures.map((feature, idx) => (
                  <tr key={feature.id} className={idx % 2 === 0 ? "bg-muted/30" : ""}>
                    <td className="sticky left-0 z-10 bg-inherit border-b px-4 py-3">
                      <div className="text-sm font-medium">{feature.name}</div>
                      <div className="text-xs text-muted-foreground hidden sm:block">
                        {feature.description}
                      </div>
                    </td>
                    {allSolutions.map((solution) => {
                      const support = solution.featureSupport[feature.id];
                      return (
                        <td
                          key={`${solution.slug}-${feature.id}`}
                          className="border-b px-3 py-3 text-center"
                        >
                          {support === "full" && (
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                              <CheckIcon className="h-3.5 w-3.5" weight="bold" />
                            </span>
                          )}
                          {support === "partial" && (
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                              <MinusIcon className="h-3.5 w-3.5" weight="bold" />
                            </span>
                          )}
                          {support === "none" && (
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-muted text-muted-foreground/40">
                              <MinusIcon className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckIcon className="h-3 w-3" weight="bold" />
            </span>
            <span>Full support</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <MinusIcon className="h-3 w-3" weight="bold" />
            </span>
            <span>Partial support</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-muted text-muted-foreground/40">
              <MinusIcon className="h-3 w-3" />
            </span>
            <span>Not available</span>
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section bordered variant="muted">
        <div className="relative rounded-2xl border border-border bg-card p-8 md:p-12 overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.02)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px]" />

          <div className="relative text-center max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Not sure which solution fits?
            </h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Start with our free plan and explore all features. Upgrade anytime as your needs grow.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/app">
                <Button size="lg">
                  Start Free Trial
                  <ArrowRightIcon className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/pricing">
                <Button variant="outline" size="lg">
                  View Pricing
                </Button>
              </Link>
            </div>
            <p className="mt-6 text-xs text-muted-foreground">
              No credit card required • Free plan available forever
            </p>
          </div>
        </div>
      </Section>
    </MarketingLayout>
  );
}
