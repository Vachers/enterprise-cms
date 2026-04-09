import Link from "next/link";
import Image from "next/image";
import { Clock } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

export function RelatedPosts({ posts }: { posts: any[] }) {
  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold">Related Posts</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/${post.slug}`}
            className="group overflow-hidden rounded-xl border transition-shadow hover:shadow-md"
          >
            <div className="relative aspect-video overflow-hidden bg-muted">
              {post.coverImage ? (
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 640px) 50vw, 25vw"
                />
              ) : (
                <div className="h-full bg-gradient-to-br from-primary/10 to-primary/5" />
              )}
            </div>
            <div className="p-3">
              <h3 className="line-clamp-2 text-sm font-medium transition-colors group-hover:text-primary">
                {post.title}
              </h3>
              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {post.readingTime}m read
                <span>•</span>
                {formatRelativeTime(post.publishedAt)}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
