import { NextResponse } from "next/server";
import { db, posts, categories, tags } from "@/lib/db";
import { eq } from "drizzle-orm";
import { getBaseUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = getBaseUrl();

  const [publishedPosts, allCategories, allTags] = await Promise.all([
    db
      .select({ slug: posts.slug, updatedAt: posts.updatedAt })
      .from(posts)
      .where(eq(posts.status, "published")),
    db.select({ slug: categories.slug }).from(categories),
    db.select({ slug: tags.slug }).from(tags),
  ]);

  const staticPages = [
    { url: baseUrl, changefreq: "daily", priority: 1.0 },
    { url: `${baseUrl}/search`, changefreq: "weekly", priority: 0.5 },
  ];

  const postUrls = publishedPosts.map((p) => ({
    url: `${baseUrl}/${p.slug}`,
    changefreq: "weekly",
    priority: 0.8,
    lastmod: p.updatedAt.toISOString(),
  }));

  const categoryUrls = allCategories.map((c) => ({
    url: `${baseUrl}/category/${c.slug}`,
    changefreq: "weekly",
    priority: 0.7,
  }));

  const tagUrls = allTags.map((t) => ({
    url: `${baseUrl}/tag/${t.slug}`,
    changefreq: "weekly",
    priority: 0.5,
  }));

  const allUrls = [...staticPages, ...postUrls, ...categoryUrls, ...tagUrls];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${u.url}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
    ${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
