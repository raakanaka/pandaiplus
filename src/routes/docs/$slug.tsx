import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { MarketingLayout, Section } from "@/components/marketing";
import { allDocs } from "content-collections";
import { useMDXComponent } from "@content-collections/mdx/react";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { BookOpenIcon } from "@phosphor-icons/react/dist/csr/BookOpen";

export const Route = createFileRoute("/docs/$slug")({
  component: DocPage,
  loader: ({ params }) => {
    const doc = allDocs.find((d) => d.slug === params.slug);
    if (!doc) {
      throw notFound();
    }

    const sortedDocs = allDocs.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    const currentIndex = sortedDocs.findIndex((d) => d.slug === params.slug);
    const prevDoc = currentIndex > 0 ? sortedDocs[currentIndex - 1] : null;
    const nextDoc =
      currentIndex < sortedDocs.length - 1 ? sortedDocs[currentIndex + 1] : null;

    return { doc, prevDoc, nextDoc, allDocs: sortedDocs };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.doc.title} - Evaly Docs`,
      },
      {
        name: "description",
        content: loaderData?.doc.description,
      },
    ],
  }),
});

function DocPage() {
  const { doc, prevDoc, nextDoc, allDocs: sortedDocs } = Route.useLoaderData();
  const MDXContent = useMDXComponent(doc.mdx);

  return (
    <MarketingLayout maxWidth="6xl">
      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden lg:block w-64 flex-shrink-0 border-r">
          <div className="sticky top-16 p-6 max-h-[calc(100vh-4rem)] overflow-y-auto">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <BookOpenIcon className="h-4 w-4" />
              Documentation
            </h2>
            <nav className="space-y-1">
              {sortedDocs.map((d) => (
                <Link
                  key={d.slug}
                  to="/docs/$slug"
                  params={{ slug: d.slug }}
                  className={`block px-3 py-2 text-sm rounded-md transition-colors ${
                    d.slug === doc.slug
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {d.title}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">
          <Section className="pt-16 pb-8">
            <Link
              to="/docs"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8 lg:hidden"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to docs
            </Link>

            {doc.category && (
              <div className="inline-block px-2 py-0.5 text-xs bg-primary/10 text-primary rounded mb-4">
                {doc.category}
              </div>
            )}

            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              {doc.title}
            </h1>

            <p className="text-lg text-muted-foreground">{doc.description}</p>
          </Section>

          <Section className="py-8 border-t">
            <article className="prose prose-neutral dark:prose-invert max-w-none">
              <MDXContent />
            </article>
          </Section>

          {/* Prev/Next Navigation */}
          <Section className="py-8 border-t">
            <div className="flex items-center justify-between gap-4">
              {prevDoc ? (
                <Link
                  to="/docs/$slug"
                  params={{ slug: prevDoc.slug }}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeftIcon className="h-4 w-4" />
                  <div>
                    <div className="text-xs text-muted-foreground">Previous</div>
                    <div className="font-medium">{prevDoc.title}</div>
                  </div>
                </Link>
              ) : (
                <div />
              )}

              {nextDoc ? (
                <Link
                  to="/docs/$slug"
                  params={{ slug: nextDoc.slug }}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground text-right"
                >
                  <div>
                    <div className="text-xs text-muted-foreground">Next</div>
                    <div className="font-medium">{nextDoc.title}</div>
                  </div>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              ) : (
                <div />
              )}
            </div>
          </Section>
        </main>
      </div>
    </MarketingLayout>
  );
}
