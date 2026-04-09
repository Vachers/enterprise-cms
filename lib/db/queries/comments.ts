import { db, comments, users } from "@/lib/db";
import { eq, and, desc, isNull, count } from "drizzle-orm";
import type { NewComment } from "@/lib/db/schema";

export async function getApprovedCommentsForPost(postId: string) {
  const topLevel = await db
    .select({
      id: comments.id,
      content: comments.content,
      createdAt: comments.createdAt,
      likeCount: comments.likeCount,
      author: {
        id: users.id,
        name: users.name,
        image: users.image,
        username: users.username,
      },
    })
    .from(comments)
    .leftJoin(users, eq(comments.authorId, users.id))
    .where(
      and(
        eq(comments.postId, postId),
        eq(comments.status, "approved"),
        isNull(comments.parentId)
      )
    )
    .orderBy(desc(comments.createdAt));

  const withReplies = await Promise.all(
    topLevel.map(async (comment) => {
      const replies = await db
        .select({
          id: comments.id,
          content: comments.content,
          createdAt: comments.createdAt,
          likeCount: comments.likeCount,
          author: {
            id: users.id,
            name: users.name,
            image: users.image,
            username: users.username,
          },
        })
        .from(comments)
        .leftJoin(users, eq(comments.authorId, users.id))
        .where(and(eq(comments.parentId, comment.id), eq(comments.status, "approved")))
        .orderBy(comments.createdAt);
      return { ...comment, replies };
    })
  );

  return withReplies;
}

export async function createComment(data: NewComment) {
  const result = await db.insert(comments).values(data).returning();
  return result[0];
}

export async function updateCommentStatus(id: string, status: "pending" | "approved" | "spam") {
  const result = await db
    .update(comments)
    .set({ status, updatedAt: new Date() })
    .where(eq(comments.id, id))
    .returning();
  return result[0];
}

export async function deleteComment(id: string) {
  await db.delete(comments).where(eq(comments.id, id));
}

export async function getAllCommentsForAdmin({
  limit = 20,
  offset = 0,
  status,
}: {
  limit?: number;
  offset?: number;
  status?: string;
} = {}) {
  const conditions = status ? [eq(comments.status, status as any)] : [];

  return db
    .select({
      id: comments.id,
      content: comments.content,
      status: comments.status,
      createdAt: comments.createdAt,
      author: {
        id: users.id,
        name: users.name,
        email: users.email,
      },
      postId: comments.postId,
    })
    .from(comments)
    .leftJoin(users, eq(comments.authorId, users.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(comments.createdAt))
    .limit(limit)
    .offset(offset);
}
