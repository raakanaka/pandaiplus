const siteUrl = "https://www.evaly.io";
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

interface ArticleJsonLdConfig {
  title: string;
  description: string;
  path: string;
  datePublished?: string;
  dateModified?: string;
  author?: string;
  category?: string;
}

/**
 * Generate JSON-LD structured data for documentation/articles
 */
export function getArticleJsonLd({
  title,
  description,
  path,
  datePublished,
  dateModified,
  author = "Evaly Team",
  category,
}: ArticleJsonLdConfig): string {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: title,
    description: description,
    url: `${siteUrl}${path}`,
    author: {
      "@type": "Organization",
      name: author,
      url: siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: siteName,
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}${path}`,
    },
    ...(datePublished && { datePublished }),
    ...(dateModified && { dateModified }),
    ...(category && { articleSection: category }),
  };

  return JSON.stringify(jsonLd);
}

/**
 * Generate JSON-LD for the website/organization
 */
export function getWebsiteJsonLd(): string {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: siteUrl,
    description: "Create, deliver, and analyze online tests with real-time monitoring and AI-powered question generation.",
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/docs?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return JSON.stringify(jsonLd);
}

/**
 * Generate JSON-LD for SoftwareApplication
 */
export function getSoftwareJsonLd(): string {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: siteName,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    url: siteUrl,
    description: "Online testing platform with real-time monitoring, AI question generation, and comprehensive analytics.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: "Free tier available",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      ratingCount: "100",
    },
  };

  return JSON.stringify(jsonLd);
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
