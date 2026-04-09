import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/utils";

export function TrendingSidebar({ posts }: { posts: any[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <TrendingUp className="h-4 w-4 text-orange-500" />
          Trending
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {posts.map((post, i) => (
          <Link key={post.id} href={`/${post.slug}`} className="flex items-start gap-3 group">
            <span className="shrink-0 text-3xl font-bold text-muted-foreground/30 leading-none">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium line-clamp-2 transition-colors group-hover:text-primary">
                {post.title}
              </p>
              <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                {post.category && <span>{post.category.name}</span>}
                <span>•</span>
                <span>{formatNumber(post.viewCount)} views</span>
              </div>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
