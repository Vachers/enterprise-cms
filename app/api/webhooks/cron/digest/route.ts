import { NextRequest, NextResponse } from "next/server";
import { db, newsletterSubscribers, posts } from "@/lib/db";
import { eq, desc, gte } from "drizzle-orm";
import { sendWeeklyDigest } from "@/lib/email/resend";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  // Verify cron secret
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const [subscribers, weeklyPosts] = await Promise.all([
      db.select().from(newsletterSubscribers).where(eq(newsletterSubscribers.isConfirmed, true)),
      db
        .select({ title: posts.title, slug: posts.slug, excerpt: posts.excerpt })
        .from(posts)
        .where(eq(posts.status, "published"))
        .orderBy(desc(posts.publishedAt))
        .limit(5),
    ]);

    if (weeklyPosts.length === 0) {
      return NextResponse.json({ message: "No posts to send" });
    }

    const postsData = weeklyPosts.map((p) => ({
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt ?? "",
    }));

    let sent = 0;
    for (const subscriber of subscribers) {
      await sendWeeklyDigest(subscriber.email, subscriber.name ?? "Reader", postsData);
      sent++;
    }

    return NextResponse.json({ message: `Digest sent to ${sent} subscribers` });
  } catch (err) {
    console.error("Digest cron error:", err);
    return NextResponse.json({ error: "Failed to send digest" }, { status: 500 });
  }
}
