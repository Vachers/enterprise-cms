import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getTagById, updateTag, deleteTag } from "@/lib/db/queries/tags";
import { updateTagSchema } from "@/lib/validations";
import { deleteCached, cacheKeys } from "@/lib/cache/redis";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const tag = await getTagById(params.id);
  if (!tag) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: tag });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user || !["admin", "editor"].includes((session.user as any).role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const validated = updateTagSchema.safeParse(body);
  if (!validated.success) {
    return NextResponse.json({ error: "Validation failed", details: validated.error.flatten() }, { status: 400 });
  }

  const tag = await updateTag(params.id, validated.data);
  await deleteCached(cacheKeys.tags());
  return NextResponse.json({ data: tag });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user || !["admin", "editor"].includes((session.user as any).role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await deleteTag(params.id);
  await deleteCached(cacheKeys.tags());
  return NextResponse.json({ message: "Tag deleted" });
}
