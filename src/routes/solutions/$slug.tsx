import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { MinusIcon } from "@phosphor-icons/react/dist/csr/Minus";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { TargetIcon } from "@phosphor-icons/react/dist/csr/Target";
import { MarketingLayout, Section, SectionHeader } from "@/components/marketing";
import {
  getSolutionBySlug,
  allSolutions,
  platformFeatures,
} from "@/data/solutions";
import { getSeoMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/solutions/$slug")({
  component: SolutionPage,
  loader: ({ params }) => {
    const solution = getSolutionBySlug(params.slug);
    if (!solution) {
      throw notFound();
    }
    return {
      slug: solution.slug,
      title: solution.title,
      shortTitle: solution.shortTitle,
      description: solution.description,
      longDescription: solution.longDescription,
      features: solution.features,
      benefits: solution.benefits,
      featureSupport: solution.featureSupport,
      stats: solution.stats,
      useCases: solution.useCases,
    };
  },
  head: ({ loaderData }) =>
    getSeoMeta({
      title: `${loaderData?.title || "Solution"} - Evaly Testing Platform`,
      description: loaderData?.longDescription || "",
      path: `/solutions/${loaderData?.slug}`,
    }),
});

function SolutionPage() {
  const loaderData = Route.useLoaderData();
  const solution = getSolutionBySlug(loaderData.slug)!;
  const Icon = solution.icon;

  // Get other solutions for navigation (exclude current, limit to 4)
  const otherSolutions = allSolutions.filter((s) => s.slug !== solution.slug).slice(0, 4);

  return (
    <MarketingLayout>
      {/* Hero */}
      <Section className="pt-24 md:pt-32 pb-12">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div>
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <Link to="/solutions" className="hover:text-foreground transition-colors">
                Solutions
              </Link>
              <span>/</span>
              <span className="text-primary">{loaderData.shortTitle}</span>
            </div>

            {/* Icon and Title */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                <Icon className="h-7 w-7 text-primary" weight="duotone" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                  {loaderData.title}
                </h1>
                <p className="text-muted-foreground">{loaderData.description}</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-xl">
              {loaderData.longDescription}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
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
            </div>

            {/* Stats */}
            {loaderData.stats && loaderData.stats.length > 0 && (
              <div className="flex flex-wrap gap-6 pt-6 border-t">
                {loaderData.stats.map((stat) => (
                  <div key={stat.label}>
                    <div className="text-2xl md:text-3xl font-bold text-primary">
                      {stat.value}
                    </div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Benefits Card */}
          <div className="lg:sticky lg:top-24">
            <div className="rounded-2xl border bg-card p-6 md:p-8">
              <h3 className="font-semibold text-lg mb-6">Why choose Evaly?</h3>
              <ul className="space-y-4">
                {loaderData.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 mt-0.5">
                      <CheckCircleIcon className="h-4 w-4 text-primary" weight="fill" />
                    </div>
                    <span className="text-muted-foreground leading-relaxed">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>

      {/* Use Cases */}
      {loaderData.useCases && loaderData.useCases.length > 0 && (
        <Section bordered variant="muted">
          <SectionHeader
            title="Common use cases"
            description={`How ${loaderData.shortTitle.toLowerCase()} use Evaly`}
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {loaderData.useCases.map((useCase) => (
              <div
                key={useCase}
                className="flex items-start gap-3 p-4 rounded-xl border bg-card"
              >
                <TargetIcon className="h-5 w-5 shrink-0 mt-0.5 text-primary" weight="duotone" />
                <span className="text-sm">{useCase}</span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Key Features */}
      <Section bordered>
        <SectionHeader
          title="Key features"
          description={`Everything you need for ${loaderData.shortTitle.toLowerCase()}`}
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loaderData.features.map((feature) => (
            <div
              key={feature.title}
              className="group p-6 rounded-2xl border bg-card hover:border-primary/30 hover:shadow-md transition-all"
            >
              <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* Feature Support Table */}
      <Section bordered variant="muted">
        <SectionHeader
          title="Feature availability"
          description="See which platform features are available for this solution"
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {platformFeatures.map((feature) => {
            const support = solution.featureSupport[feature.id];
            return (
              <div
                key={feature.id}
                className={cn(
                  "flex items-center gap-4 p-4 rounded-xl border bg-card",
                  support === "none" && "opacity-50"
                )}
              >
                <div>
                  {support === "full" && (
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                      <CheckIcon className="h-4 w-4" weight="bold" />
                    </span>
                  )}
                  {support === "partial" && (
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                      <MinusIcon className="h-4 w-4" weight="bold" />
                    </span>
                  )}
                  {support === "none" && (
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground/40">
                      <MinusIcon className="h-4 w-4" />
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{feature.name}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {support === "full" && "Full support"}
                    {support === "partial" && "Partial support"}
                    {support === "none" && "Not available"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-8 text-sm text-muted-foreground">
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

      {/* Other Solutions */}
      <Section bordered>
        <SectionHeader
          title="Explore other solutions"
          description="Find the perfect fit for your testing needs"
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {otherSolutions.map((s) => (
            <Link
              key={s.slug}
              to="/solutions/$slug"
              params={{ slug: s.slug }}
              className="group flex items-start gap-4 p-4 rounded-xl border bg-card hover:border-primary/30 hover:shadow-md transition-all"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <s.icon className="h-5 w-5 text-primary" weight="duotone" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-sm group-hover:text-primary transition-colors">
                  {s.title}
                </h3>
                <p className="text-xs text-muted-foreground truncate">{s.description}</p>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link to="/solutions">
            <Button variant="outline">
              View All Solutions
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Section>

      {/* CTA */}
      <Section bordered variant="muted">
        <div className="relative rounded-2xl border border-border bg-card p-8 md:p-12 overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.02)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px]" />

          <div className="relative text-center max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Ready for {loaderData.shortTitle.toLowerCase()}?
            </h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Start creating assessments today. No credit card required.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/app">
                <Button size="lg">
                  Get Started Free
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
