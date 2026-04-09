import { db, users } from "@/lib/db";
import { eq, desc, like, and, count } from "drizzle-orm";
import type { NewUser } from "@/lib/db/schema";

export async function getUserById(id: string) {
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0] ?? null;
}

export async function getUserByEmail(email: string) {
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result[0] ?? null;
}

export async function getUserByUsername(username: string) {
  const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
  return result[0] ?? null;
}

export async function getAllUsers({
  limit = 20,
  offset = 0,
  search,
  role,
}: {
  limit?: number;
  offset?: number;
  search?: string;
  role?: string;
} = {}) {
  const conditions = [];
  if (search) conditions.push(like(users.email, `%${search}%`));
  if (role) conditions.push(eq(users.role, role as any));

  return db
    .select()
    .from(users)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(users.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateUser(id: string, data: Partial<NewUser>) {
  const result = await db
    .update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning();
  return result[0];
}

export async function deleteUser(id: string) {
  await db.delete(users).where(eq(users.id, id));
}

export async function getUsersCount() {
  const result = await db.select({ count: count() }).from(users);
  return result[0]?.count ?? 0;
}

export async function blockUser(id: string, blocked: boolean) {
  return updateUser(id, { isBlocked: blocked });
}

export async function completeOnboarding(
  id: string,
  data: { username: string; bio?: string }
) {
  return updateUser(id, {
    ...data,
    onboardingCompleted: true,
  });
}
