import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { db, notifications } from "@/lib/db";
import { eq, desc, and } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, session.user.id))
    .orderBy(desc(notifications.createdAt))
    .limit(20);

  const unreadCount = items.filter((n) => !n.isRead).length;

  return NextResponse.json({ data: items, unreadCount });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Mark all as read
  await db
    .update(notifications)
    .set({ isRead: true })
    .where(
      and(eq(notifications.userId, session.user.id), eq(notifications.isRead, false))
    );

  return NextResponse.json({ success: true });
}
