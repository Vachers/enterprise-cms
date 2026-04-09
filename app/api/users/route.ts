import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getAllUsers, getUsersCount } from "@/lib/db/queries/users";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !["admin"].includes((session.user as any).role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");
  const search = searchParams.get("search") ?? undefined;
  const role = searchParams.get("role") ?? undefined;
  const offset = (page - 1) * limit;

  const users = await getAllUsers({ limit, offset, search, role });
  const total = await getUsersCount();

  return NextResponse.json({ data: users, total, page, pageSize: limit });
}
