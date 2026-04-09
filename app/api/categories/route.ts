import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getAllCategories, createCategory, getCategoryTree } from "@/lib/db/queries/categories";
import { createCategorySchema } from "@/lib/validations";
import { getCached, setCached, deleteCached, cacheKeys, CACHE_TTL } from "@/lib/cache/redis";

export async function GET(req: NextRequest) {
  const tree = req.nextUrl.searchParams.get("tree") === "true";

  const cacheKey = cacheKeys.categories();
  const cached = await getCached(cacheKey);
  if (cached) return NextResponse.json({ data: cached });

  try {
    const data = tree ? await getCategoryTree() : await getAllCategories();
    await setCached(cacheKey, data, CACHE_TTL.LONG);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !["admin", "editor"].includes((session.user as any).role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validated = createCategorySchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: "Validation failed", details: validated.error.flatten() }, { status: 400 });
    }

    const category = await createCategory(validated.data);
    await deleteCached(cacheKeys.categories());
    return NextResponse.json({ data: category }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
