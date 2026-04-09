import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getApprovedCommentsForPost, createComment, getAllCommentsForAdmin } from "@/lib/db/queries/comments";
import { createCommentSchema } from "@/lib/validations";
import { apiRateLimiter } from "@/lib/cache/redis";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const postId = searchParams.get("postId");
  const admin = searchParams.get("admin") === "true";

  if (admin) {
    const session = await auth();
    if (!session?.user || !["admin", "editor"].includes((session.user as any).role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const status = searchParams.get("status") ?? undefined;
    const comments = await getAllCommentsForAdmin({ status });
    return NextResponse.json({ data: comments });
  }

  if (!postId) return NextResponse.json({ error: "postId required" }, { status: 400 });
  const comments = await getApprovedCommentsForPost(postId);
  return NextResponse.json({ data: comments });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const ip = req.headers.get("x-forwarded-for") ?? "anonymous";
  const { success } = await apiRateLimiter.limit(ip);
  if (!success) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  const body = await req.json();
  const validated = createCommentSchema.safeParse(body);
  if (!validated.success) {
    return NextResponse.json({ error: "Validation failed", details: validated.error.flatten() }, { status: 400 });
  }

  const comment = await createComment({
    ...validated.data,
    authorId: session.user.id!,
    status: "approved", // Auto-approve for now; change to "pending" for moderation
  });

  return NextResponse.json({ data: comment }, { status: 201 });
}
