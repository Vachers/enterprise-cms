import { db, categories } from "@/lib/db";
import { eq, isNull, desc } from "drizzle-orm";
import type { NewCategory } from "@/lib/db/schema";

export async function getAllCategories() {
  return db.select().from(categories).orderBy(categories.sortOrder, categories.name);
}

export async function getRootCategories() {
  return db
    .select()
    .from(categories)
    .where(isNull(categories.parentId))
    .orderBy(categories.sortOrder, categories.name);
}

export async function getCategoryBySlug(slug: string) {
  const result = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);
  return result[0] ?? null;
}

export async function getCategoryById(id: string) {
  const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return result[0] ?? null;
}

export async function getCategoryChildren(parentId: string) {
  return db
    .select()
    .from(categories)
    .where(eq(categories.parentId, parentId))
    .orderBy(categories.sortOrder);
}

export async function createCategory(data: NewCategory) {
  const result = await db.insert(categories).values(data).returning();
  return result[0];
}

export async function updateCategory(id: string, data: Partial<NewCategory>) {
  const result = await db
    .update(categories)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(categories.id, id))
    .returning();
  return result[0];
}

export async function deleteCategory(id: string) {
  await db.delete(categories).where(eq(categories.id, id));
}

export async function getCategoryTree(): Promise<any[]> {
  const all = await getAllCategories();
  const map = new Map<string, any>();
  const roots: any[] = [];

  for (const cat of all) {
    map.set(cat.id, { ...cat, children: [] });
  }

  for (const cat of all) {
    if (cat.parentId && map.has(cat.parentId)) {
      map.get(cat.parentId)!.children.push(map.get(cat.id)!);
    } else {
      roots.push(map.get(cat.id)!);
    }
  }

  return roots;
}
