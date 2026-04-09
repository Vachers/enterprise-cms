"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Clock, Eye, Heart, ArrowRight } from "lucide-react";
import { formatRelativeTime, formatNumber, getInitials } from "@/lib/utils";

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  news: { bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-700 dark:text-red-400" },
  "how-to": { bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-700 dark:text-blue-400" },
  tools: { bg: "bg-emerald-100 dark:bg-emerald-900/30", text: "text-emerald-700 dark:text-emerald-400" },
  regulations: { bg: "bg-orange-100 dark:bg-orange-900/30", text: "text-orange-700 dark:text-orange-400" },
  technology: { bg: "bg-violet-100 dark:bg-violet-900/30", text: "text-violet-700 dark:text-violet-400" },
  default: { bg: "bg-muted", text: "text-muted-foreground" },
};

function getCategoryStyle(slug?: string) {
  if (!slug) return CATEGORY_COLORS.default;
  return CATEGORY_COLORS[slug.toLowerCase()] ?? CATEGORY_COLORS.default;
}

export function PostGrid({ posts }: { posts: any[] }) {
  if (!posts.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <p className="text-base font-medium">No posts found</p>
        <p className="text-sm">Check back later for new content</p>
      </div>
    );
  }

  return (
    <div>
      {/* Section header */}
      <div className="mb-5 flex items-center justify-between border-b pb-3">
        <div className="flex items-center gap-3">
          <span className="h-5 w-1 rounded-full bg-red-600" />
          <h2 className="text-lg font-bold tracking-tight">Latest News</h2>
        </div>
        <Link
          href="/home"
          className="flex items-center gap-1 text-sm font-medium text-red-600 transition-colors hover:text-red-700"
        >
          View All
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* List */}
      <div className="divide-y">
        {posts.map((post, i) => (
          <PostListItem key={post.id} post={post} index={i} />
        ))}
      </div>
    </div>
  );
}

function PostListItem({ post, index }: { post: any; index: number }) {
  const catStyle = getCategoryStyle(post.category?.slug);

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className="group flex gap-4 py-4 transition-colors first:pt-0 last:pb-0"
    >
      {/* Thumbnail */}
      <Link
        href={`/${post.slug}`}
        className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-muted sm:h-24 sm:w-36"
        tabIndex={-1}
        aria-hidden="true"
      >
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="144px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
            <span className="text-3xl font-extrabold text-primary/20">{post.title?.[0]}</span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="space-y-1.5">
          {/* Category badge */}
          {post.category && (
            <span
              className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${catStyle.bg} ${catStyle.text}`}
            >
              {post.category.name}
            </span>
          )}

          {/* Title */}
          <Link href={`/${post.slug}`}>
            <h3 className="line-clamp-2 text-sm font-bold leading-snug transition-colors group-hover:text-red-600 sm:text-base">
              {post.title}
            </h3>
          </Link>

          {/* Excerpt */}
          {post.excerpt && (
            <p className="hidden line-clamp-1 text-xs leading-relaxed text-muted-foreground sm:block">
              {post.excerpt}
            </p>
          )}
        </div>

        {/* Meta row */}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {post.author?.name && (
            <span className="font-medium text-foreground">{post.author.name}</span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {post.readingTime} min
          </span>
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" />
            {formatNumber(post.viewCount)}
          </span>
          <span className="flex items-center gap-1">
            <Heart className="h-3 w-3" />
            {formatNumber(post.likeCount)}
          </span>
          <span className="ml-auto text-[11px]">{formatRelativeTime(post.publishedAt)}</span>
        </div>
      </div>
    </motion.article>
  );
}