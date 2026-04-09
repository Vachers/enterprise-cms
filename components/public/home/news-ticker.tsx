"use client";

import Link from "next/link";
import { Zap } from "lucide-react";

export function NewsTicker({ posts }: { posts: any[] }) {
  if (!posts.length) return null;

  const items = [...posts, ...posts]; // Duplicate for seamless loop

  return (
    <div className="border-y bg-primary/5">
      <div className="flex items-center overflow-hidden">
        {/* Label */}
        <div className="flex shrink-0 items-center gap-2 bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground">
          <Zap className="h-4 w-4" />
          <span>LATEST</span>
        </div>

        {/* Ticker */}
        <div className="relative overflow-hidden flex-1">
          <div className="animate-ticker flex gap-8 whitespace-nowrap py-2.5">
            {items.map((post, i) => (
              <Link
                key={`${post.id}-${i}`}
                href={`/${post.slug}`}
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                {post.title}
                <span className="mx-4 text-muted-foreground">•</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
