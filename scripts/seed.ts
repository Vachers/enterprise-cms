import { db } from "@/lib/db";
import {
  users,
  categories,
  tags,
  posts,
  postTags,
  siteSettings,
  seoSettings,
  adUnits,
} from "@/lib/db/schema";
import { slugify } from "@/lib/utils";

async function seed() {
  console.log("🌱 Seeding database...");

  // Seed site settings
  await db
    .insert(siteSettings)
    .values({
      name: "Enterprise CMS",
      tagline: "The World's Best Content Platform",
      description: "A world-class enterprise content management system powered by AI",
      email: "hello@example.com",
      themeDefault: "system",
      accentColor: "#6366f1",
      featCommentsEnabled: true,
      featLikesEnabled: true,
      featBookmarksEnabled: true,
      featNewsletterEnabled: true,
      postsPerPage: 12,
    })
    .onConflictDoNothing();

  // Seed SEO settings
  await db
    .insert(seoSettings)
    .values({
      siteTitle: "Enterprise CMS — AI-Powered Content Platform",
      siteDescription: "A world-class enterprise CMS with AI-powered content creation",
      sitemapEnabled: true,
    })
    .onConflictDoNothing();

  // Seed admin user
  const [adminUser] = await db
    .insert(users)
    .values({
      email: "admin@example.com",
      name: "Admin User",
      username: "admin",
      role: "admin",
      onboardingCompleted: true,
      bio: "Platform administrator",
    })
    .onConflictDoNothing()
    .returning();

  const adminId = adminUser?.id;

  if (!adminId) {
    console.log("Admin user already exists, fetching...");
  }

  const existingAdmin = await db
    .select()
    .from(users)
    .limit(1);
  const userId = adminId ?? existingAdmin[0]?.id;

  if (!userId) {
    console.error("No user found, cannot seed posts");
    return;
  }

  // Seed categories
  const categoryData = [
    { name: "Technology", slug: "technology", description: "Latest in tech" },
    { name: "Design", slug: "design", description: "UI/UX and design" },
    { name: "Business", slug: "business", description: "Business insights" },
    { name: "Science", slug: "science", description: "Scientific discoveries" },
    { name: "Health", slug: "health", description: "Health and wellness" },
  ];

  const [techCategory] = await db
    .insert(categories)
    .values(categoryData)
    .onConflictDoNothing()
    .returning();

  // Seed tags
  const tagData = [
    { name: "AI", slug: "ai", color: "#6366f1" },
    { name: "JavaScript", slug: "javascript", color: "#f59e0b" },
    { name: "React", slug: "react", color: "#06b6d4" },
    { name: "Next.js", slug: "nextjs", color: "#000000" },
    { name: "TypeScript", slug: "typescript", color: "#3b82f6" },
    { name: "Database", slug: "database", color: "#10b981" },
    { name: "Security", slug: "security", color: "#ef4444" },
    { name: "Performance", slug: "performance", color: "#8b5cf6" },
  ];

  const seededTags = await db
    .insert(tags)
    .values(tagData)
    .onConflictDoNothing()
    .returning();

  // Seed sample posts
  const samplePosts = [
    {
      title: "Getting Started with Next.js 14 and App Router",
      slug: "getting-started-with-nextjs-14-app-router",
      excerpt: "A comprehensive guide to building modern web applications with Next.js 14's powerful App Router architecture.",
      status: "published" as const,
      featured: true,
      readingTime: 8,
      viewCount: 4250,
      likeCount: 320,
    },
    {
      title: "The Future of AI in Web Development",
      slug: "future-of-ai-in-web-development",
      excerpt: "Explore how artificial intelligence is revolutionizing the way we build and interact with web applications.",
      status: "published" as const,
      featured: false,
      readingTime: 6,
      viewCount: 3800,
      likeCount: 280,
    },
    {
      title: "Building a Production-Ready PostgreSQL Schema with Drizzle ORM",
      slug: "production-ready-postgresql-schema-drizzle-orm",
      excerpt: "Learn how to design and implement a robust database schema using Drizzle ORM and PostgreSQL.",
      status: "published" as const,
      featured: false,
      readingTime: 12,
      viewCount: 2900,
      likeCount: 220,
    },
    {
      title: "TypeScript Best Practices for Large-Scale Applications",
      slug: "typescript-best-practices-large-scale-apps",
      excerpt: "Essential TypeScript patterns and practices for building maintainable, scalable applications.",
      status: "published" as const,
      featured: false,
      readingTime: 10,
      viewCount: 2400,
      likeCount: 190,
    },
    {
      title: "Mastering Tailwind CSS: From Beginner to Expert",
      slug: "mastering-tailwind-css",
      excerpt: "A complete guide to Tailwind CSS, covering everything from basics to advanced techniques.",
      status: "draft" as const,
      featured: false,
      readingTime: 15,
      viewCount: 0,
      likeCount: 0,
    },
  ];

  const existingCategories = await db.select().from(categories);
  const categoryId = existingCategories[0]?.id;

  for (const post of samplePosts) {
    const [seededPost] = await db
      .insert(posts)
      .values({
        ...post,
        authorId: userId,
        categoryId,
        publishedAt: post.status === "published" ? new Date() : null,
        content: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: post.excerpt }],
            },
          ],
        },
      })
      .onConflictDoNothing()
      .returning();

    // Add some tags to each post
    if (seededPost && seededTags.length > 0) {
      const randomTags = seededTags.slice(0, 3);
      await db
        .insert(postTags)
        .values(randomTags.map((tag) => ({ postId: seededPost.id, tagId: tag.id })))
        .onConflictDoNothing();
    }
  }

  // Seed ad units
  await db
    .insert(adUnits)
    .values([
      { name: "Header Banner", slot: "header-banner", type: "banner", isActive: true },
      { name: "Sidebar Top", slot: "sidebar-top", type: "sidebar", isActive: true },
      { name: "In-Article 1", slot: "in-article-1", type: "inline", isActive: true },
      { name: "In-Article 2", slot: "in-article-2", type: "inline", isActive: true },
      { name: "Footer", slot: "footer", type: "banner", isActive: false },
    ])
    .onConflictDoNothing();

  console.log("✅ Database seeded successfully!");
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
