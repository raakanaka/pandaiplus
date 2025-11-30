import { createFileRoute, Link } from "@tanstack/react-router";
import { MarketingLayout, Section, SectionHeader } from "@/components/marketing";
import { allPosts } from "content-collections";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { motion } from "motion/react";
import { getSeoMeta } from "@/lib/seo";

export const Route = createFileRoute("/blog/")({
  component: BlogPage,
  head: () => getSeoMeta({
    title: "Blog - Evaly",
    description: "Latest news, updates, and insights from the Evaly team about online assessments and testing.",
    path: "/blog",
  }),
});

function BlogPage() {
  const posts = allPosts
    .filter((post) => post.published)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const featuredPost = posts[0];
  const otherPosts = posts.slice(1);

  return (
    <MarketingLayout>
      {/* Hero */}
      <Section className="pt-16 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground mb-6">
            BLOG
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Insights & Updates
          </h1>
          <p className="text-lg text-muted-foreground">
            News, tips, and best practices for creating better online assessments.
          </p>
        </motion.div>
      </Section>

      {posts.length === 0 ? (
        <Section bordered>
          <p className="text-muted-foreground text-center py-12">
            No posts yet. Check back soon!
          </p>
        </Section>
      ) : (
        <>
          {/* Featured Post */}
          {featuredPost && (
            <Section bordered>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Link
                  to="/blog/$slug"
                  params={{ slug: featuredPost.slug }}
                  className="group block"
                >
                  <article className="relative p-8 md:p-12 rounded-2xl border border-border bg-card hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                    <div className="absolute top-6 right-6">
                      <span className="inline-block px-3 py-1 text-xs font-medium bg-primary text-primary-foreground rounded-full">
                        Latest
                      </span>
                    </div>

                    {featuredPost.tags && featuredPost.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {featuredPost.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-block px-2.5 py-1 text-xs bg-muted text-muted-foreground rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <h2 className="text-2xl md:text-3xl font-bold mb-4 group-hover:text-primary transition-colors">
                      {featuredPost.title}
                    </h2>

                    <p className="text-muted-foreground mb-6 text-lg max-w-2xl">
                      {featuredPost.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CalendarIcon className="h-4 w-4" />
                        <time dateTime={featuredPost.date}>
                          {new Date(featuredPost.date).toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </time>
                        {featuredPost.author && (
                          <>
                            <span className="text-border">•</span>
                            <span>{featuredPost.author}</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-1 text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        Read article
                        <ArrowRightIcon className="h-4 w-4" />
                      </div>
                    </div>
                  </article>
                </Link>
              </motion.div>
            </Section>
          )}

          {/* Other Posts */}
          {otherPosts.length > 0 && (
            <Section bordered>
              <SectionHeader
                title="More Articles"
                description="Explore our collection of guides and insights"
              />

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {otherPosts.map((post, index) => (
                  <motion.div
                    key={post.slug}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 + index * 0.05 }}
                  >
                    <Link
                      to="/blog/$slug"
                      params={{ slug: post.slug }}
                      className="group block h-full"
                    >
                      <article className="h-full p-6 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-md transition-all duration-300 flex flex-col">
                        {post.tags && post.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {post.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="inline-block px-2 py-0.5 text-[10px] bg-muted text-muted-foreground rounded-full"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                          {post.title}
                        </h3>

                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">
                          {post.description}
                        </p>

                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/50">
                          <time
                            dateTime={post.date}
                            className="text-xs text-muted-foreground"
                          >
                            {new Date(post.date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </time>

                          <ArrowRightIcon className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                        </div>
                      </article>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </Section>
          )}
        </>
      )}
    </MarketingLayout>
  );
}
