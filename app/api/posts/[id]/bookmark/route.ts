import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { toggleBookmark } from "@/lib/db/queries/posts";

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const bookmarked = await toggleBookmark(session.user.id, params.id);
  return NextResponse.json({ bookmarked });
}
