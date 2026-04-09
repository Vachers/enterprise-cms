import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { db, adUnits } from "@/lib/db";
import { createAdUnitSchema } from "@/lib/validations";

export async function GET() {
  const ads = await db.select().from(adUnits);
  return NextResponse.json({ data: ads });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !["admin"].includes((session.user as any).role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const validated = createAdUnitSchema.safeParse(body);
  if (!validated.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const [ad] = await db.insert(adUnits).values(validated.data).returning();
  return NextResponse.json({ data: ad }, { status: 201 });
}
