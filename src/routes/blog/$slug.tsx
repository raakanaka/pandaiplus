import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { MarketingLayout, Section } from "@/components/marketing";
import { allPosts } from "content-collections";
import { useMDXComponent } from "@content-collections/mdx/react";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { UserIcon } from "@phosphor-icons/react/dist/csr/User";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { getArticleJsonLd, getSeoMeta } from "@/lib/seo";
import { motion } from "motion/react";

export const Route = createFileRoute("/blog/$slug")({
  component: BlogPostPage,
  loader: ({ params }) => {
    const sortedPosts = allPosts
      .filter((p) => p.published)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const post = sortedPosts.find((p) => p.slug === params.slug);
    if (!post) {
      throw notFound();
    }

    const currentIndex = sortedPosts.findIndex((p) => p.slug === params.slug);
    const prevPost = currentIndex < sortedPosts.length - 1 ? sortedPosts[currentIndex + 1] : null;
    const nextPost = currentIndex > 0 ? sortedPosts[currentIndex - 1] : null;

    return { post, prevPost, nextPost };
  },
  head: ({ loaderData }) => getSeoMeta({
    title: `${loaderData?.post.title} - Evaly Blog`,
    description: loaderData?.post.description || "",
    path: `/blog/${loaderData?.post.slug}`,
  }),
});

function BlogPostPage() {
  const { post, prevPost, nextPost } = Route.useLoaderData();
  const MDXContent = useMDXComponent(post.mdx);

  // Generate JSON-LD for SEO
  const jsonLd = getArticleJsonLd({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    datePublished: post.date,
    author: post.author,
  });

  return (
    <MarketingLayout>
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      {/* Header */}
      <Section className="pt-16 pb-8" maxWidth="3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to blog
          </Link>

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-block px-2.5 py-1 text-xs bg-primary/10 text-primary rounded-full font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-6">
            {post.title}
          </h1>

          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            {post.description}
          </p>

          <div className="flex items-center gap-6 text-sm text-muted-foreground pb-8 border-b border-border">
            <div className="flex items-center gap-2">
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
              <div className="flex items-center gap-2">
                <UserIcon className="h-4 w-4" />
                <span>{post.author}</span>
              </div>
            )}
          </div>
        </motion.div>
      </Section>

      {/* Content */}
      <Section className="py-8" maxWidth="3xl">
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="prose prose-lg prose-neutral dark:prose-invert max-w-none
            prose-headings:font-semibold prose-headings:tracking-tight
            prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-4
            prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
            prose-p:text-muted-foreground prose-p:leading-relaxed
            prose-li:text-muted-foreground
            prose-a:text-primary prose-a:no-underline hover:prose-a:underline
            prose-strong:text-foreground prose-strong:font-semibold
            prose-code:text-sm prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none
            prose-pre:bg-muted prose-pre:border prose-pre:border-border/50 prose-pre:rounded-xl
            prose-blockquote:border-l-primary prose-blockquote:bg-muted/30 prose-blockquote:py-1 prose-blockquote:px-6 prose-blockquote:rounded-r-lg
            prose-img:rounded-xl prose-img:border prose-img:border-border/50"
        >
          <MDXContent />
        </motion.article>
      </Section>

      {/* Navigation */}
      {(prevPost || nextPost) && (
        <Section className="py-8" maxWidth="3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="pt-8 border-t border-border"
          >
            <div className="grid grid-cols-2 gap-4">
              {prevPost ? (
                <Link
                  to="/blog/$slug"
                  params={{ slug: prevPost.slug }}
                  className="group p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-all"
                >
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
                    <ArrowLeftIcon className="h-3 w-3" />
                    Previous
                  </div>
                  <div className="font-medium group-hover:text-primary transition-colors line-clamp-2">
                    {prevPost.title}
                  </div>
                </Link>
              ) : (
                <div />
              )}

              {nextPost ? (
                <Link
                  to="/blog/$slug"
                  params={{ slug: nextPost.slug }}
                  className="group p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-all text-right"
                >
                  <div className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground mb-2">
                    Next
                    <ArrowRightIcon className="h-3 w-3" />
                  </div>
                  <div className="font-medium group-hover:text-primary transition-colors line-clamp-2">
                    {nextPost.title}
                  </div>
                </Link>
              ) : (
                <div />
              )}
            </div>
          </motion.div>
        </Section>
      )}
    </MarketingLayout>
  );
}
