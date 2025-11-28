import { createFileRoute, Link } from "@tanstack/react-router";
import { MarketingLayout, Section } from "@/components/marketing";
import { allDocs } from "content-collections";
import { BookOpenIcon } from "@phosphor-icons/react/dist/csr/BookOpen";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";

export const Route = createFileRoute("/docs/")({
  component: DocsPage,
  head: () => ({
    meta: [
      {
        title: "Documentation - Evaly",
      },
      {
        name: "description",
        content:
          "Learn how to use Evaly with our comprehensive documentation and guides.",
      },
    ],
  }),
});

function DocsPage() {
  const docs = allDocs.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

  // Group docs by category
  const categories = docs.reduce(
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

  return (
    <MarketingLayout>
      <Section className="pt-16 pb-8">
        <div className="max-w-3xl">
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground mb-6">
            DOCUMENTATION
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-6">
            Learn how to use
            <br />
            <span className="text-primary">Evaly</span>
          </h1>

          <p className="text-lg text-muted-foreground">
            Everything you need to know about creating, managing, and analyzing
            your assessments.
          </p>
        </div>
      </Section>

      <Section bordered>
        {docs.length === 0 ? (
          <p className="text-muted-foreground text-center py-12">
            Documentation coming soon!
          </p>
        ) : (
          <div className="space-y-12">
            {Object.entries(categories).map(([category, categoryDocs]) => (
              <div key={category}>
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <BookOpenIcon className="h-5 w-5 text-primary" />
                  {category}
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {categoryDocs.map((doc) => (
                    <Link
                      key={doc.slug}
                      to="/docs/$slug"
                      params={{ slug: doc.slug }}
                      className="group block p-4 border rounded-lg hover:border-primary/50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                            {doc.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {doc.description}
                          </p>
                        </div>
                        <ArrowRightIcon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-1" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Quick Links */}
      <Section bordered variant="muted">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-4">Need Help?</h2>
          <p className="text-muted-foreground mb-8">
            Can't find what you're looking for? Our team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/contact">
              <button className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                Contact Support
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </button>
            </Link>
          </div>
        </div>
      </Section>
    </MarketingLayout>
  );
}
