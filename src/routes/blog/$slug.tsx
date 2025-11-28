import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { MarketingLayout, Section } from "@/components/marketing";
import { allPosts } from "content-collections";
import { useMDXComponent } from "@content-collections/mdx/react";
import { CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { UserIcon } from "@phosphor-icons/react/dist/csr/User";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";

export const Route = createFileRoute("/blog/$slug")({
  component: BlogPostPage,
  loader: ({ params }) => {
    const post = allPosts.find((p) => p.slug === params.slug);
    if (!post || !post.published) {
      throw notFound();
    }
    return { post };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.post.title} - Evaly Blog`,
      },
      {
        name: "description",
        content: loaderData?.post.description,
      },
    ],
  }),
});

function BlogPostPage() {
  const { post } = Route.useLoaderData();
  const MDXContent = useMDXComponent(post.mdx);

  return (
    <MarketingLayout maxWidth="3xl">
      <Section className="pt-16 pb-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to blog
        </Link>

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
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

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
          {post.title}
        </h1>

        <p className="text-lg text-muted-foreground mb-6">{post.description}</p>

        <div className="flex items-center gap-4 text-sm text-muted-foreground pb-8 border-b">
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
      </Section>

      <Section className="py-8">
        <article className="prose prose-neutral dark:prose-invert max-w-none">
          <MDXContent />
        </article>
      </Section>
    </MarketingLayout>
  );
}
