/**
 * Generate sitemap.xml for SEO
 * Run with: bun run scripts/generate-sitemap.ts
 */

import { allDocs } from "../.content-collections/generated";
import { allPosts } from "../.content-collections/generated";
import { writeFileSync } from "fs";

const SITE_URL = "https://www.evaly.io";

// Static pages
const staticPages = [
  { path: "/", priority: 1.0, changefreq: "weekly" },
  { path: "/features", priority: 0.9, changefreq: "weekly" },
  { path: "/pricing", priority: 0.9, changefreq: "weekly" },
  { path: "/solutions", priority: 0.8, changefreq: "weekly" },
  { path: "/docs", priority: 0.8, changefreq: "weekly" },
  { path: "/blog", priority: 0.7, changefreq: "weekly" },
  { path: "/about", priority: 0.6, changefreq: "monthly" },
  { path: "/contact", priority: 0.6, changefreq: "monthly" },
  { path: "/privacy", priority: 0.3, changefreq: "yearly" },
  { path: "/terms", priority: 0.3, changefreq: "yearly" },
  { path: "/t", priority: 0.5, changefreq: "monthly" },
];

// Solution pages
const solutionPages = [
  "educators",
  "hr-professionals",
  "corporate-trainers",
  "certification-bodies",
  "recruitment",
  "employee-training",
  "certification-exams",
  "academic-testing",
  "skills-assessment",
  "compliance-training",
];

function generateSitemap() {
  const today = new Date().toISOString().split("T")[0];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;

  // Add static pages
  for (const page of staticPages) {
    xml += `  <url>
    <loc>${SITE_URL}${page.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>
`;
  }

  // Add solution pages
  for (const slug of solutionPages) {
    xml += `  <url>
    <loc>${SITE_URL}/solutions/${slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
`;
  }

  // Add doc pages
  for (const doc of allDocs) {
    xml += `  <url>
    <loc>${SITE_URL}/docs/${doc.slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
`;
  }

  // Add blog posts
  for (const post of allPosts) {
    if (post.published !== false) {
      xml += `  <url>
    <loc>${SITE_URL}/blog/${post.slug}</loc>
    <lastmod>${post.date || today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
`;
    }
  }

  xml += `</urlset>`;

  writeFileSync("public/sitemap.xml", xml);
  console.log(
    "✅ Generated sitemap.xml with",
    staticPages.length +
      solutionPages.length +
      allDocs.length +
      allPosts.length,
    "URLs"
  );
}

generateSitemap();
