import { db, posts, users, categories, tags, postTags, likes, bookmarks } from "@/lib/db";
import { eq, desc, asc, and, or, like, sql, inArray, count, lt, gt } from "drizzle-orm";
import type { NewPost } from "@/lib/db/schema";

export async function getPublishedPosts({
  limit = 12,
  offset = 0,
  categorySlug,
  tagSlug,
  search,
}: {
  limit?: number;
  offset?: number;
  categorySlug?: string;
  tagSlug?: string;
  search?: string;
} = {}) {
  let query = db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      excerpt: posts.excerpt,
      coverImage: posts.coverImage,
      coverImageAlt: posts.coverImageAlt,
      readingTime: posts.readingTime,
      viewCount: posts.viewCount,
      likeCount: posts.likeCount,
      publishedAt: posts.publishedAt,
      featured: posts.featured,
      author: {
        id: users.id,
        name: users.name,
        image: users.image,
        username: users.username,
      },
      category: {
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
      },
    })
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .where(eq(posts.status, "published"))
    .orderBy(desc(posts.publishedAt))
    .limit(limit)
    .offset(offset);

  return query;
}

export async function getPostBySlug(slug: string) {
  const result = await db
    .select()
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .where(and(eq(posts.slug, slug), eq(posts.status, "published")))
    .limit(1);

  if (!result[0]) return null;

  const tagsResult = await db
    .select({ tag: tags })
    .from(postTags)
    .leftJoin(tags, eq(postTags.tagId, tags.id))
    .where(eq(postTags.postId, result[0].posts.id));

  return {
    ...result[0].posts,
    author: result[0].users,
    category: result[0].categories,
    tags: tagsResult.map((t) => t.tag).filter(Boolean),
  };
}

export async function getPostById(id: string) {
  const result = await db
    .select()
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .where(eq(posts.id, id))
    .limit(1);

  if (!result[0]) return null;

  const tagsResult = await db
    .select({ tag: tags })
    .from(postTags)
    .leftJoin(tags, eq(postTags.tagId, tags.id))
    .where(eq(postTags.postId, id));

  return {
    ...result[0].posts,
    author: result[0].users,
    category: result[0].categories,
    tags: tagsResult.map((t) => t.tag).filter(Boolean),
  };
}

export async function getFeaturedPosts(limit = 5) {
  return db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      excerpt: posts.excerpt,
      coverImage: posts.coverImage,
      readingTime: posts.readingTime,
      viewCount: posts.viewCount,
      likeCount: posts.likeCount,
      publishedAt: posts.publishedAt,
      author: {
        id: users.id,
        name: users.name,
        image: users.image,
      },
      category: {
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
      },
    })
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .where(and(eq(posts.status, "published"), eq(posts.featured, true)))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);
}

export async function getTrendingPosts(limit = 10) {
  return db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      coverImage: posts.coverImage,
      viewCount: posts.viewCount,
      likeCount: posts.likeCount,
      publishedAt: posts.publishedAt,
      category: {
        name: categories.name,
        slug: categories.slug,
      },
    })
    .from(posts)
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .where(eq(posts.status, "published"))
    .orderBy(desc(posts.viewCount))
    .limit(limit);
}

export async function getRelatedPosts(postId: string, categoryId: string | null, limit = 4) {
  const conditions = [eq(posts.status, "published")];
  if (categoryId) conditions.push(eq(posts.categoryId, categoryId));

  return db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      coverImage: posts.coverImage,
      readingTime: posts.readingTime,
      publishedAt: posts.publishedAt,
    })
    .from(posts)
    .where(and(...conditions, sql`${posts.id} != ${postId}`))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);
}

export async function getAllPostsForAdmin({
  limit = 20,
  offset = 0,
  status,
  search,
}: {
  limit?: number;
  offset?: number;
  status?: string;
  search?: string;
} = {}) {
  const conditions = [];
  if (status) conditions.push(eq(posts.status, status as any));
  if (search) conditions.push(like(posts.title, `%${search}%`));

  return db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      status: posts.status,
      viewCount: posts.viewCount,
      publishedAt: posts.publishedAt,
      createdAt: posts.createdAt,
      author: {
        id: users.id,
        name: users.name,
        image: users.image,
      },
      category: {
        name: categories.name,
      },
    })
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function createPost(data: NewPost) {
  const result = await db.insert(posts).values(data).returning();
  return result[0];
}

export async function updatePost(id: string, data: Partial<NewPost>) {
  const result = await db
    .update(posts)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(posts.id, id))
    .returning();
  return result[0];
}

export async function deletePost(id: string) {
  await db.delete(posts).where(eq(posts.id, id));
}

export async function incrementViewCount(postId: string) {
  await db
    .update(posts)
    .set({ viewCount: sql`${posts.viewCount} + 1` })
    .where(eq(posts.id, postId));
}

export async function getPostsCount(status?: string) {
  const conditions = status ? [eq(posts.status, status as any)] : [];
  const result = await db
    .select({ count: count() })
    .from(posts)
    .where(conditions.length > 0 ? and(...conditions) : undefined);
  return result[0]?.count ?? 0;
}

export async function setPostTags(postId: string, tagIds: string[]) {
  await db.delete(postTags).where(eq(postTags.postId, postId));
  if (tagIds.length > 0) {
    await db.insert(postTags).values(tagIds.map((tagId) => ({ postId, tagId })));
  }
}

export async function toggleLike(userId: string, postId: string) {
  const existing = await db
    .select()
    .from(likes)
    .where(and(eq(likes.userId, userId), eq(likes.postId, postId)))
    .limit(1);

  if (existing.length > 0) {
    await db.delete(likes).where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
    await db
      .update(posts)
      .set({ likeCount: sql`${posts.likeCount} - 1` })
      .where(eq(posts.id, postId));
    return false;
  } else {
    await db.insert(likes).values({ userId, postId });
    await db
      .update(posts)
      .set({ likeCount: sql`${posts.likeCount} + 1` })
      .where(eq(posts.id, postId));
    return true;
  }
}

export async function toggleBookmark(userId: string, postId: string) {
  const existing = await db
    .select()
    .from(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.postId, postId)))
    .limit(1);

  if (existing.length > 0) {
    await db
      .delete(bookmarks)
      .where(and(eq(bookmarks.userId, userId), eq(bookmarks.postId, postId)));
    return false;
  } else {
    await db.insert(bookmarks).values({ userId, postId });
    return true;
  }
}

export async function getUserLikedPosts(userId: string, postIds: string[]) {
  if (postIds.length === 0) return [];
  const result = await db
    .select({ postId: likes.postId })
    .from(likes)
    .where(and(eq(likes.userId, userId), inArray(likes.postId, postIds)));
  return result.map((r) => r.postId);
}

export async function getUserBookmarkedPosts(userId: string, postIds: string[]) {
  if (postIds.length === 0) return [];
  const result = await db
    .select({ postId: bookmarks.postId })
    .from(bookmarks)
    .where(and(eq(bookmarks.userId, userId), inArray(bookmarks.postId, postIds)));
  return result.map((r) => r.postId);
}
