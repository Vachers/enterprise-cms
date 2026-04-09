import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { db, adUnits } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user || !["admin"].includes((session.user as any).role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const [ad] = await db
    .update(adUnits)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(adUnits.id, params.id))
    .returning();

  return NextResponse.json({ data: ad });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user || !["admin"].includes((session.user as any).role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await db.delete(adUnits).where(eq(adUnits.id, params.id));
  return NextResponse.json({ message: "Deleted" });
}
