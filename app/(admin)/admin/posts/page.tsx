import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAllPostsForAdmin } from "@/lib/db/queries/posts";
import { PostsTable } from "@/components/admin/posts/posts-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata: Metadata = { title: "Posts" };

export default async function PostsPage({
  searchParams,
}: {
  searchParams: { status?: string; search?: string; page?: string };
}) {
  const page = parseInt(searchParams.page ?? "1");
  const posts = await getAllPostsForAdmin({
    limit: 20,
    offset: (page - 1) * 20,
    status: searchParams.status,
    search: searchParams.search,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Posts</h2>
          <p className="text-muted-foreground">Manage and organize your content</p>
        </div>
        <Button asChild>
          <Link href="/admin/posts/new">
            <Plus className="mr-2 h-4 w-4" />
            New Post
          </Link>
        </Button>
      </div>

      <Tabs defaultValue={searchParams.status ?? "all"}>
        <div className="flex items-center justify-between gap-4">
          <TabsList>
            <TabsTrigger value="all" asChild>
              <Link href="/admin/posts">All</Link>
            </TabsTrigger>
            <TabsTrigger value="published" asChild>
              <Link href="/admin/posts?status=published">Published</Link>
            </TabsTrigger>
            <TabsTrigger value="draft" asChild>
              <Link href="/admin/posts?status=draft">Drafts</Link>
            </TabsTrigger>
            <TabsTrigger value="scheduled" asChild>
              <Link href="/admin/posts?status=scheduled">Scheduled</Link>
            </TabsTrigger>
            <TabsTrigger value="archived" asChild>
              <Link href="/admin/posts?status=archived">Archived</Link>
            </TabsTrigger>
          </TabsList>

          <form className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="search"
              placeholder="Search posts..."
              defaultValue={searchParams.search}
              className="pl-9"
            />
          </form>
        </div>

        <TabsContent value={searchParams.status ?? "all"} className="mt-6">
          <PostsTable posts={posts} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
