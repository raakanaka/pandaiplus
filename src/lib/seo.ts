const siteUrl = "https://evaly.io";
const siteName = "Evaly";
const twitterHandle = "@evalyio";
const defaultOgImage = `${siteUrl}/og-image.png`;

interface SeoConfig {
  title: string;
  description: string;
  path?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export function getSeoMeta({ title, description, path = "", ogImage = defaultOgImage, noIndex = false }: SeoConfig) {
  const url = `${siteUrl}${path}`;

  const meta: Array<Record<string, string>> = [
    { title },
    { name: "description", content: description },
    // Open Graph
    { property: "og:type", content: "website" },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: ogImage },
    { property: "og:site_name", content: siteName },
    // Twitter
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: twitterHandle },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: ogImage },
  ];

  if (noIndex) {
    meta.push({ name: "robots", content: "noindex, nofollow" });
  }

  return {
    meta,
    links: [
      { rel: "canonical", href: url },
    ],
  };
}
