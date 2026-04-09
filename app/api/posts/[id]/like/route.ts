import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { toggleLike } from "@/lib/db/queries/posts";

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const liked = await toggleLike(session.user.id, params.id);
  return NextResponse.json({ liked });
}
