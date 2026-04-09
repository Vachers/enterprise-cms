"use client";

import Link from "next/link";
import { useState } from "react";
import { Edit, Trash2, Eye, MoreHorizontal, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card } from "@/components/ui/card";
import { formatDate, formatNumber } from "@/lib/utils";
import { toast } from "sonner";

const statusVariants: Record<string, any> = {
  published: "success",
  draft: "outline",
  scheduled: "warning",
  archived: "secondary",
};

export function PostsTable({ posts }: { posts: any[] }) {
  const [localPosts, setLocalPosts] = useState(posts);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;

    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLocalPosts((prev) => prev.filter((p) => p.id !== id));
      toast.success("Post deleted");
    } else {
      toast.error("Failed to delete post");
    }
  };

  if (localPosts.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-muted-foreground">No posts found</p>
        <Button asChild className="mt-4" size="sm">
          <Link href="/admin/posts/new">Create your first post</Link>
        </Button>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Title</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Author</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Category</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Views</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {localPosts.map((post) => (
              <tr key={post.id} className="transition-colors hover:bg-muted/30">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/posts/${post.id}`}
                    className="max-w-[240px] truncate font-medium hover:text-primary block"
                  >
                    {post.title}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className="text-muted-foreground">{post.author?.name ?? "—"}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-muted-foreground">{post.category?.name ?? "—"}</span>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={statusVariants[post.status] ?? "outline"}>
                    {post.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right text-muted-foreground">
                  {formatNumber(post.viewCount)}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(post.publishedAt ?? post.createdAt, { month: "short", day: "numeric", year: "numeric" })}
                </td>
                <td className="px-4 py-3 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/posts/${post.id}`}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      {post.status === "published" && (
                        <DropdownMenuItem asChild>
                          <Link href={`/${post.slug}`} target="_blank">
                            <Eye className="mr-2 h-4 w-4" />
                            View Post
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleDelete(post.id, post.title)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
