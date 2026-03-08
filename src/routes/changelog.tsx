import { createFileRoute } from "@tanstack/react-router";
import { MarketingLayout, Section } from "@/components/marketing";
import { allChangelogs } from "content-collections";
import { getSeoMeta } from "@/lib/seo";
import { formatDistanceToNow, format } from "date-fns";
import { RocketLaunchIcon } from "@phosphor-icons/react/dist/csr/RocketLaunch";
import { WrenchIcon } from "@phosphor-icons/react/dist/csr/Wrench";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { MDXContent } from "@content-collections/mdx/react";

export const Route = createFileRoute("/changelog")({
  component: ChangelogPage,
  head: () =>
    getSeoMeta({
      title: "Riwayat Perubahan - Evaly",
      description:
        "Lihat apa yang baru di Evaly. Fitur terbaru, peningkatan, dan perbaikan bug.",
      path: "/changelog",
    }),
});

function ChangelogPage() {
  // Sort by date, newest first, then by version for same-date entries
  const entries = [...allChangelogs].sort((a, b) => {
    const dateDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
    if (dateDiff !== 0) return dateDiff;
    // Same date - sort by version descending
    return b.version.localeCompare(a.version, undefined, { numeric: true });
  });

  return (
    <MarketingLayout>
      {/* Hero */}
      <Section className="pt-16">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-primary/10 mb-6">
            <RocketLaunchIcon className="size-8 text-primary" weight="fill" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Apa yang baru di Evaly?
          </h1>
          <p className="text-lg text-muted-foreground">
            Semua fitur terbaru, peningkatan, dan perbaikan.
          </p>
        </div>
      </Section>

      {/* Changelog Entries */}
      <div className="max-w-2xl mx-auto mb-16">
        {entries.map((entry, index) => (
          <ChangelogEntry
            key={entry.version}
            entry={entry}
            showDivider={index < entries.length - 1}
          />
        ))}
      </div>
    </MarketingLayout>
  );
}

function ChangelogEntry({
  entry,
  showDivider,
}: {
  entry: (typeof allChangelogs)[number];
  showDivider: boolean;
}) {
  const date = new Date(entry.date);
  const relativeDate = formatDistanceToNow(date, { addSuffix: true });
  const formattedDate = format(date, "EEEE, MMMM d, yyyy");

  return (
    <article className="mb-16 last:mb-0">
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
              <RocketLaunchIcon
                className="size-4 text-green-600"
                weight="fill"
              />
              Fitur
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

        {/* Improvements */}
        {entry.improvements && entry.improvements.length > 0 && (
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold mb-3">
              <SparkleIcon className="size-4 text-blue-600" weight="fill" />
              Peningkatan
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

        {/* Fixes */}
        {entry.fixes && entry.fixes.length > 0 && (
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold mb-3">
              <WrenchIcon className="size-4 text-orange-600" weight="fill" />
              Perbaikan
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
      </div>

      {/* Divider */}
      {showDivider && <div className="my-6 border-t" />}

      {/* Description */}
      {entry.mdx && (
        <div className="mt-6 custom-prose">
          <MDXContent code={entry.mdx} />
        </div>
      )}

      {showDivider && <div className="mt-12 border-t" />}
    </article>
  );
}
