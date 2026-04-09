import { NextRequest, NextResponse } from "next/server";
import { db, adUnits } from "@/lib/db";
import { eq, sql } from "drizzle-orm";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const redirectUrl = req.nextUrl.searchParams.get("url") ?? "/";

  try {
    await db
      .update(adUnits)
      .set({ clicks: sql`${adUnits.clicks} + 1` })
      .where(eq(adUnits.id, params.id));

    return NextResponse.redirect(redirectUrl, { status: 302 });
  } catch {
    return NextResponse.redirect(redirectUrl, { status: 302 });
  }
}
