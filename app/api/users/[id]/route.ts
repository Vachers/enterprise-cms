import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getUserById, updateUser, deleteUser, blockUser } from "@/lib/db/queries/users";
import { updateUserSchema } from "@/lib/validations";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.id !== params.id && (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const user = await getUserById(params.id);
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: user });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isAdmin = (session.user as any).role === "admin";
  if (session.user.id !== params.id && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const validated = updateUserSchema.safeParse(body);
  if (!validated.success) {
    return NextResponse.json({ error: "Validation failed", details: validated.error.flatten() }, { status: 400 });
  }

  // Only admins can change roles
  if (validated.data.role && !isAdmin) {
    delete validated.data.role;
  }

  const user = await updateUser(params.id, validated.data as any);
  return NextResponse.json({ data: user });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await deleteUser(params.id);
  return NextResponse.json({ message: "User deleted" });
}
