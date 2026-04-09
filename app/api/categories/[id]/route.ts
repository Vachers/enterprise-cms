import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getCategoryById, updateCategory, deleteCategory } from "@/lib/db/queries/categories";
import { updateCategorySchema } from "@/lib/validations";
import { deleteCached, cacheKeys } from "@/lib/cache/redis";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const category = await getCategoryById(params.id);
  if (!category) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: category });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user || !["admin", "editor"].includes((session.user as any).role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validated = updateCategorySchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: "Validation failed", details: validated.error.flatten() }, { status: 400 });
    }

    const category = await updateCategory(params.id, validated.data);
    await deleteCached(cacheKeys.categories());
    return NextResponse.json({ data: category });
  } catch (err) {
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user || !["admin", "editor"].includes((session.user as any).role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await deleteCategory(params.id);
    await deleteCached(cacheKeys.categories());
    return NextResponse.json({ message: "Category deleted" });
  } catch (err) {
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 });
  }
}
