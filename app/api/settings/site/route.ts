import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { db, siteSettings } from "@/lib/db";
import { siteSettingsSchema } from "@/lib/validations";
import { deleteCached, cacheKeys } from "@/lib/cache/redis";
import { sql } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const validated = siteSettingsSchema.safeParse(body);
  if (!validated.success) {
    return NextResponse.json({ error: "Validation failed", details: validated.error.flatten() }, { status: 400 });
  }

  // Upsert site settings
  const existing = await db.select().from(siteSettings).limit(1);

  if (existing.length > 0) {
    await db.update(siteSettings).set({ ...validated.data, updatedAt: new Date() });
  } else {
    await db.insert(siteSettings).values(validated.data);
  }

  await deleteCached(cacheKeys.siteSettings());

  return NextResponse.json({ success: true });
}
