import { createFileRoute } from "@tanstack/react-router";
import { MarketingLayout, Section } from "@/components/marketing";
import { allChangelogs } from "content-collections";
import { useMDXComponent } from "@content-collections/mdx/react";
import { motion } from "motion/react";
import { getSeoMeta } from "@/lib/seo";
import { formatDistanceToNow, format } from "date-fns";
import { RocketLaunchIcon } from "@phosphor-icons/react/dist/csr/RocketLaunch";
import { WrenchIcon } from "@phosphor-icons/react/dist/csr/Wrench";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";

export const Route = createFileRoute("/changelog")({
  component: ChangelogPage,
  head: () =>
    getSeoMeta({
      title: "Changelog - Evaly",
      description:
        "See what's new in Evaly. Latest features, improvements, and bug fixes.",
      path: "/changelog",
    }),
});

function ChangelogPage() {
  // Sort by date, newest first
  const entries = [...allChangelogs].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <MarketingLayout>
      {/* Hero */}
      <Section className="pt-16 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto"
        >
          <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-primary/10 mb-6">
            <RocketLaunchIcon className="size-8 text-primary" weight="fill" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            What's new in Evaly?
          </h1>
          <p className="text-lg text-muted-foreground">
            All the latest features, improvements, and fixes.
          </p>
        </motion.div>
      </Section>

      {/* Changelog Entries */}
      <Section className="pt-8">
        <div className="max-w-2xl mx-auto">
          {entries.map((entry, index) => (
            <ChangelogEntry key={entry.version} entry={entry} index={index} />
          ))}
        </div>
      </Section>
    </MarketingLayout>
  );
}

function ChangelogEntry({
  entry,
  index,
}: {
  entry: (typeof allChangelogs)[number];
  index: number;
}) {
  const MDXContent = useMDXComponent(entry.mdx);
  const date = new Date(entry.date);
  const relativeDate = formatDistanceToNow(date, { addSuffix: true });
  const formattedDate = format(date, "EEEE, MMMM d, yyyy");

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="mb-16 last:mb-0"
    >
      {/* Version Header */}
      <div className="mb-6">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
          {entry.version}
        </h2>
        <p className="text-sm text-muted-foreground">
          {relativeDate} — {formattedDate}
        </p>
      </div>

      {/* Categories */}
      <div className="space-y-6">
        {/* Features */}
        {entry.features && entry.features.length > 0 && (
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold mb-3">
              <RocketLaunchIcon className="size-4 text-green-600" weight="fill" />
              Features
            </h3>
            <ul className="space-y-2">
              {entry.features.map((feature: string, i: number) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-muted-foreground"
                >
                  <span className="mt-2 size-1.5 rounded-full bg-muted-foreground/50 shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Fixes */}
        {entry.fixes && entry.fixes.length > 0 && (
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold mb-3">
              <WrenchIcon className="size-4 text-orange-600" weight="fill" />
              Fixes
            </h3>
            <ul className="space-y-2">
              {entry.fixes.map((fix: string, i: number) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-muted-foreground"
                >
                  <span className="mt-2 size-1.5 rounded-full bg-muted-foreground/50 shrink-0" />
                  <span>{fix}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Improvements */}
        {entry.improvements && entry.improvements.length > 0 && (
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold mb-3">
              <SparkleIcon className="size-4 text-blue-600" weight="fill" />
              Improvements
            </h3>
            <ul className="space-y-2">
              {entry.improvements.map((improvement: string, i: number) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-muted-foreground"
                >
                  <span className="mt-2 size-1.5 rounded-full bg-muted-foreground/50 shrink-0" />
                  <span>{improvement}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* MDX Content (optional extended description) */}
      <div className="mt-6 prose prose-neutral dark:prose-invert prose-sm max-w-none prose-p:text-muted-foreground prose-headings:font-semibold prose-h2:text-lg prose-h2:mt-6 prose-h2:mb-3 prose-h3:text-base prose-h3:mt-4 prose-h3:mb-2 prose-ul:my-2 prose-li:text-muted-foreground">
        <MDXContent />
      </div>

      {/* Divider */}
      {index < 2 && <div className="mt-12 border-t" />}
    </motion.article>
  );
}
