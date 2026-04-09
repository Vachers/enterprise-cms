import { db, tags, postTags, posts } from "@/lib/db";
import { eq, desc, sql } from "drizzle-orm";
import type { NewTag } from "@/lib/db/schema";

export async function getAllTags() {
  return db.select().from(tags).orderBy(desc(tags.postCount), tags.name);
}

export async function getTagBySlug(slug: string) {
  const result = await db.select().from(tags).where(eq(tags.slug, slug)).limit(1);
  return result[0] ?? null;
}

export async function getTagById(id: string) {
  const result = await db.select().from(tags).where(eq(tags.id, id)).limit(1);
  return result[0] ?? null;
}

export async function createTag(data: NewTag) {
  const result = await db.insert(tags).values(data).returning();
  return result[0];
}

export async function updateTag(id: string, data: Partial<NewTag>) {
  const result = await db
    .update(tags)
    .set(data)
    .where(eq(tags.id, id))
    .returning();
  return result[0];
}

export async function deleteTag(id: string) {
  await db.delete(tags).where(eq(tags.id, id));
}

export async function getTagsForPost(postId: string) {
  return db
    .select({ tag: tags })
    .from(postTags)
    .leftJoin(tags, eq(postTags.tagId, tags.id))
    .where(eq(postTags.postId, postId));
}
