import type { Metadata } from "next";
import { getAllUsers, getUsersCount } from "@/lib/db/queries/users";
import { UsersTable } from "@/components/admin/users/users-table";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: { searchParams: { page?: string; search?: string; role?: string } }) {
  const page = parseInt(searchParams.page ?? "1");
  const users = await getAllUsers({ limit: 20, offset: (page - 1) * 20, search: searchParams.search, role: searchParams.role });
  const total = await getUsersCount();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Users</h2>
        <p className="text-muted-foreground">Manage user accounts and roles</p>
      </div>
      <UsersTable users={users} total={total} />
    </div>
  );
}
