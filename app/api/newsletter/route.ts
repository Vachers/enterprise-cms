import { NextRequest, NextResponse } from "next/server";
import { db, newsletterSubscribers } from "@/lib/db";
import { newsletterSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const validated = newsletterSchema.safeParse(body);
  if (!validated.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  try {
    await db
      .insert(newsletterSubscribers)
      .values({
        email: validated.data.email,
        name: validated.data.name,
        isConfirmed: true,
      })
      .onConflictDoNothing();

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to subscribe" }, { status: 500 });
  }
}
