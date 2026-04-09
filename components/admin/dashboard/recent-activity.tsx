import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/utils";

const statusVariants: Record<string, "default" | "success" | "warning" | "outline"> = {
  published: "success",
  draft: "outline",
  scheduled: "warning",
  archived: "outline",
};

export function RecentActivity({ posts }: { posts: any[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recent Posts</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {posts.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">No posts yet</p>
        ) : (
          posts.map((post) => (
            <Link
              key={post.id}
              href={`/admin/posts/${post.id}`}
              className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{post.title}</p>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant={statusVariants[post.status] ?? "outline"} className="text-[10px]">
                    {post.status}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">
                    {formatRelativeTime(post.createdAt)}
                  </span>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <span className="text-xs text-muted-foreground">{post.viewCount} views</span>
              </div>
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  );
}
