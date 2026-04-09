import { NextRequest, NextResponse } from "next/server";
import { db, posts } from "@/lib/db";
import { eq, and, lte } from "drizzle-orm";
import { indexPost } from "@/lib/search/algolia";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();

    // Find posts scheduled to publish now or in the past
    const scheduledPosts = await db
      .select()
      .from(posts)
      .where(and(eq(posts.status, "scheduled"), lte(posts.scheduledAt, now)));

    for (const post of scheduledPosts) {
      await db
        .update(posts)
        .set({ status: "published", publishedAt: now })
        .where(eq(posts.id, post.id));

      // Index in Algolia
      await indexPost({
        objectID: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt ?? undefined,
        publishedAt: now.toISOString(),
        viewCount: post.viewCount,
      });
    }

    return NextResponse.json({ published: scheduledPosts.length });
  } catch (err) {
    console.error("Scheduled posts cron error:", err);
    return NextResponse.json({ error: "Failed to publish scheduled posts" }, { status: 500 });
  }
}
