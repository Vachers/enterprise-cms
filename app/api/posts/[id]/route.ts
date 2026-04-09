import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getPostById, updatePost, deletePost, setPostTags } from "@/lib/db/queries/posts";
import { updatePostSchema } from "@/lib/validations";
import { indexPost, removePost } from "@/lib/search/algolia";
import { deleteCachedPattern, deleteCached, cacheKeys } from "@/lib/cache/redis";
import { calculateReadingTime, generateExcerptFromContent } from "@/lib/utils";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const post = await getPostById(params.id);
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    return NextResponse.json({ data: post });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const existingPost = await getPostById(params.id);
  if (!existingPost) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  const userRole = (session.user as any).role;
  const isOwner = existingPost.authorId === session.user.id;
  if (!isOwner && !["admin", "editor"].includes(userRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const validated = updatePostSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: "Validation failed", details: validated.error.flatten() }, { status: 400 });
    }

    const data = validated.data;
    const contentStr = data.content ? JSON.stringify(data.content) : undefined;
    const readingTime = contentStr ? calculateReadingTime(contentStr) : undefined;
    const excerpt = data.excerpt ?? (data.content ? generateExcerptFromContent(data.content) : undefined);

    const updateData: any = { ...data };
    if (readingTime) updateData.readingTime = readingTime;
    if (excerpt) updateData.excerpt = excerpt;
    if (data.status === "published" && !existingPost.publishedAt) {
      updateData.publishedAt = new Date();
    }

    const post = await updatePost(params.id, updateData);

    if (data.tagIds !== undefined) {
      await setPostTags(params.id, data.tagIds ?? []);
    }

    // Update Algolia index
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
    } else if (post.status === "archived") {
      await removePost(post.id);
    }

    await deleteCachedPattern("posts:*");
    await deleteCached(cacheKeys.post(post.slug));

    return NextResponse.json({ data: post });
  } catch (err) {
    console.error("PATCH /api/posts/[id] error:", err);
    return NextResponse.json({ error: "Failed to update post" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userRole = (session.user as any).role;
  if (!["admin", "editor"].includes(userRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const post = await getPostById(params.id);
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    await deletePost(params.id);
    await removePost(params.id);
    await deleteCachedPattern("posts:*");
    await deleteCached(cacheKeys.post(post.slug));

    return NextResponse.json({ message: "Post deleted" });
  } catch (err) {
    console.error("DELETE /api/posts/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}
