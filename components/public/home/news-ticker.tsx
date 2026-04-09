"use client";

import Link from "next/link";

export function NewsTicker({ posts }: { posts: any[] }) {
  if (!posts.length) return null;

  const items = [...posts, ...posts]; // Seamless loop

  return (
    <div className="border-y bg-background">
      <div className="flex items-stretch overflow-hidden">
        {/* Breaking label */}
        <div className="flex shrink-0 items-center gap-2 bg-red-600 px-4 py-2 text-xs font-bold uppercase tracking-widest text-white">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
          </span>
          <span className="hidden sm:inline">Breaking</span>
          <span className="sm:hidden">Live</span>
        </div>

        {/* Divider */}
        <div className="w-px bg-border" />

        {/* Scrolling ticker */}
        <div className="relative flex-1 overflow-hidden">
          {/* Left fade */}
          <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-8 bg-gradient-to-r from-background to-transparent" />
          {/* Right fade */}
          <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-8 bg-gradient-to-l from-background to-transparent" />

          <div className="animate-ticker flex whitespace-nowrap py-2.5">
            {items.map((post, i) => (
              <span key={`${post.id}-${i}`} className="inline-flex items-center">
                <Link
                  href={`/${post.slug}`}
                  className="px-2 text-sm font-medium text-foreground transition-colors hover:text-red-600"
                >
                  {post.title}
                </Link>
                <span className="mx-3 text-red-500 opacity-60">◆</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}