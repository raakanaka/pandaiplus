import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "motion/react";
import { MarketingLayout } from "@/components/marketing";
import { allDocs } from "content-collections";
import { useMDXComponent } from "@content-collections/mdx/react";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { BookOpenIcon } from "@phosphor-icons/react/dist/csr/BookOpen";
import { getSeoMeta } from "@/lib/seo";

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
  head: ({ loaderData }) => getSeoMeta({
    title: `${loaderData?.doc.title} - Evaly Docs`,
    description: loaderData?.doc.description || "",
    path: `/docs/${loaderData?.doc.slug}`,
  }),
});

function DocPage() {
  const { doc, prevDoc, nextDoc, allDocs: sortedDocs } = Route.useLoaderData();
  const MDXContent = useMDXComponent(doc.mdx);

  return (
    <MarketingLayout>
      <div className="pt-24 md:pt-28">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <div className="flex gap-10">
            {/* Sidebar */}
            <aside className="hidden lg:block w-56 flex-shrink-0">
              <div className="sticky top-28">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpenIcon className="h-4 w-4 text-primary" weight="fill" />
                  <span className="text-xs font-medium">Documentation</span>
                </div>
                <nav className="space-y-0.5">
                  {sortedDocs.map((d) => (
                    <Link
                      key={d.slug}
                      to="/docs/$slug"
                      params={{ slug: d.slug }}
                      className={`block px-3 py-1.5 text-xs rounded-lg transition-colors ${
                        d.slug === doc.slug
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                    >
                      {d.title}
                    </Link>
                  ))}
                </nav>

                <div className="mt-6 pt-6 border-t border-border/50">
                  <Link
                    to="/docs"
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <ArrowLeftIcon className="h-3 w-3" />
                    All docs
                  </Link>
                </div>
              </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 min-w-0 pb-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                {/* Mobile back link */}
                <Link
                  to="/docs"
                  className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4 lg:hidden"
                >
                  <ArrowLeftIcon className="h-3 w-3" />
                  Back to docs
                </Link>

                {/* Header */}
                <div className="mb-8">
                  {doc.category && (
                    <div className="inline-flex items-center px-2.5 py-0.5 text-xs bg-primary/10 text-primary rounded-full font-medium mb-3">
                      {doc.category}
                    </div>
                  )}

                  <h1 className="text-2xl md:text-3xl font-medium tracking-tight mb-2">
                    {doc.title}
                  </h1>

                  <p className="text-sm text-muted-foreground">{doc.description}</p>
                </div>

                {/* Content */}
                <article className="prose prose-sm prose-neutral dark:prose-invert max-w-none
                  prose-headings:font-medium prose-headings:tracking-tight
                  prose-h2:text-lg prose-h2:mt-10 prose-h2:mb-4
                  prose-h3:text-base prose-h3:mt-8 prose-h3:mb-3
                  prose-p:text-muted-foreground prose-p:leading-relaxed
                  prose-li:text-muted-foreground
                  prose-code:text-xs prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
                  prose-pre:bg-muted prose-pre:border prose-pre:border-border/50 prose-pre:rounded-xl
                  prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                  prose-strong:text-foreground prose-strong:font-medium
                  prose-img:rounded-xl prose-img:border prose-img:border-border/50
                  prose-table:w-full prose-table:text-sm prose-table:border-collapse
                  prose-thead:border-b prose-thead:border-border
                  prose-th:text-left prose-th:font-medium prose-th:text-foreground prose-th:py-2 prose-th:px-3
                  prose-td:py-2 prose-td:px-3 prose-td:text-muted-foreground prose-td:border-b prose-td:border-border/50"
                >
                  <MDXContent />
                </article>

                {/* Prev/Next Navigation */}
                <div className="mt-12 pt-8 border-t border-border/50">
                  <div className="grid grid-cols-2 gap-3">
                    {prevDoc ? (
                      <Link
                        to="/docs/$slug"
                        params={{ slug: prevDoc.slug }}
                        className="group p-4 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-colors"
                      >
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                          <ArrowLeftIcon className="h-3 w-3" />
                          Previous
                        </div>
                        <div className="text-sm font-medium group-hover:text-primary transition-colors">
                          {prevDoc.title}
                        </div>
                      </Link>
                    ) : (
                      <div />
                    )}

                    {nextDoc ? (
                      <Link
                        to="/docs/$slug"
                        params={{ slug: nextDoc.slug }}
                        className="group p-4 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-colors text-right"
                      >
                        <div className="flex items-center justify-end gap-2 text-xs text-muted-foreground mb-1">
                          Next
                          <ArrowRightIcon className="h-3 w-3" />
                        </div>
                        <div className="text-sm font-medium group-hover:text-primary transition-colors">
                          {nextDoc.title}
                        </div>
                      </Link>
                    ) : (
                      <div />
                    )}
                  </div>
                </div>
              </motion.div>
            </main>
          </div>
        </div>
      </div>
    </MarketingLayout>
  );
}
