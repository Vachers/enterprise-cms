import { NextRequest, NextResponse } from "next/server";
import { db, adUnits } from "@/lib/db";
import { eq, sql } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const { slot } = await req.json();
    if (!slot) return NextResponse.json({ error: "Slot required" }, { status: 400 });

    await db
      .update(adUnits)
      .set({ impressions: sql`${adUnits.impressions} + 1` })
      .where(eq(adUnits.slot, slot));

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to track impression" }, { status: 500 });
  }
}
