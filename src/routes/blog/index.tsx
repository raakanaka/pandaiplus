import { createFileRoute, Link } from "@tanstack/react-router";
import { MarketingLayout, Section } from "@/components/marketing";
import { allPosts } from "content-collections";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { UserIcon } from "@phosphor-icons/react/dist/csr/User";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";

export const Route = createFileRoute("/blog/")({
  component: BlogPage,
  head: () => ({
    meta: [
      {
        title: "Blog - Evaly",
      },
      {
        name: "description",
        content:
          "Latest news, updates, and insights from the Evaly team about online assessments and testing.",
      },
    ],
  }),
});

function BlogPage() {
  const posts = allPosts
    .filter((post) => post.published)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <MarketingLayout>
      <Section className="pt-16 pb-8">
        <div className="max-w-3xl">
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground mb-6">
            BLOG
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-6">
            Latest updates and
            <br />
            <span className="text-primary">insights</span>
          </h1>

          <p className="text-lg text-muted-foreground">
            News, tips, and best practices for creating better online
            assessments.
          </p>
        </div>
      </Section>

      <Section bordered>
        <div className="grid gap-8">
          {posts.length === 0 ? (
            <p className="text-muted-foreground text-center py-12">
              No posts yet. Check back soon!
            </p>
          ) : (
            posts.map((post, index) => (
              <article
                key={post.slug}
                className={`${index !== 0 ? "pt-8 border-t" : ""}`}
              >
                <Link
                  to="/blog/$slug"
                  params={{ slug: post.slug }}
                  className="group block"
                >
                  <div className="flex flex-col md:flex-row md:items-start gap-4">
                    <div className="flex-1">
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {post.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-block px-2 py-0.5 text-xs bg-primary/10 text-primary rounded"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <h2 className="text-xl md:text-2xl font-bold mb-2 group-hover:text-primary transition-colors">
                        {post.title}
                      </h2>

                      <p className="text-muted-foreground mb-4">
                        {post.description}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <CalendarIcon className="h-4 w-4" />
                          <time dateTime={post.date}>
                            {new Date(post.date).toLocaleDateString("en-US", {
                              month: "long",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </time>
                        </div>
                        {post.author && (
                          <div className="flex items-center gap-1">
                            <UserIcon className="h-4 w-4" />
                            <span>{post.author}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-sm font-medium">Read more</span>
                      <ArrowRightIcon className="h-4 w-4 ml-1" />
                    </div>
                  </div>
                </Link>
              </article>
            ))
          )}
        </div>
      </Section>
    </MarketingLayout>
  );
}
