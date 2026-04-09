import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getAllPostsForAdmin, getPublishedPosts, createPost, getPostsCount, setPostTags } from "@/lib/db/queries/posts";
import { createPostSchema } from "@/lib/validations";
import { apiRateLimiter } from "@/lib/cache/redis";
import { slugify, calculateReadingTime, generateExcerptFromContent } from "@/lib/utils";
import { indexPost } from "@/lib/search/algolia";
import { deleteCachedPattern } from "@/lib/cache/redis";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "12");
  const status = searchParams.get("status") ?? undefined;
  const search = searchParams.get("search") ?? undefined;
  const admin = searchParams.get("admin") === "true";
  const offset = (page - 1) * limit;

  try {
    if (admin) {
      const session = await auth();
      if (!session?.user || !["admin", "editor"].includes((session.user as any).role)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const posts = await getAllPostsForAdmin({ limit, offset, status, search });
      const total = await getPostsCount(status);
      return NextResponse.json({ data: posts, total, page, pageSize: limit, hasMore: offset + posts.length < total });
    }

    const posts = await getPublishedPosts({ limit, offset });
    return NextResponse.json({ data: posts });
  } catch (err) {
    console.error("GET /api/posts error:", err);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = req.headers.get("x-forwarded-for") ?? "anonymous";
  const { success } = await apiRateLimiter.limit(ip);
  if (!success) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  try {
    const body = await req.json();
    const validated = createPostSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: "Validation failed", details: validated.error.flatten() }, { status: 400 });
    }

    const data = validated.data;
    const contentStr = JSON.stringify(data.content ?? "");
    const readingTime = calculateReadingTime(contentStr);
    const excerpt = data.excerpt || generateExcerptFromContent(data.content);
    const slug = data.slug || slugify(data.title);

    const post = await createPost({
      ...data,
      slug,
      excerpt,
      readingTime,
      authorId: session.user.id!,
      seoKeywords: data.seoKeywords,
      publishedAt: data.status === "published" ? new Date() : data.publishedAt ? new Date(data.publishedAt) : null,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
    } as any);

    if (data.tagIds && data.tagIds.length > 0) {
      await setPostTags(post.id, data.tagIds);
    }

    // Index in Algolia if published
    if (post.status === "published") {
      await indexPost({
        objectID: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt ?? undefined,
        coverImage: post.coverImage ?? undefined,
        publishedAt: post.publishedAt?.toISOString(),
        viewCount: post.viewCount,
        readingTime: post.readingTime,
      });
    }

    await deleteCachedPattern("posts:*");

    return NextResponse.json({ data: post }, { status: 201 });
  } catch (err) {
    console.error("POST /api/posts error:", err);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}
