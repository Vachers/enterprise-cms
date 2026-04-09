import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getAllTags, createTag } from "@/lib/db/queries/tags";
import { createTagSchema } from "@/lib/validations";
import { getCached, setCached, deleteCached, cacheKeys, CACHE_TTL } from "@/lib/cache/redis";

export async function GET() {
  const cached = await getCached(cacheKeys.tags());
  if (cached) return NextResponse.json({ data: cached });

  const tags = await getAllTags();
  await setCached(cacheKeys.tags(), tags, CACHE_TTL.LONG);
  return NextResponse.json({ data: tags });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !["admin", "editor"].includes((session.user as any).role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const validated = createTagSchema.safeParse(body);
  if (!validated.success) {
    return NextResponse.json({ error: "Validation failed", details: validated.error.flatten() }, { status: 400 });
  }

  const tag = await createTag(validated.data);
  await deleteCached(cacheKeys.tags());
  return NextResponse.json({ data: tag }, { status: 201 });
}
