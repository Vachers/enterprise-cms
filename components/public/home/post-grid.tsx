"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Clock, Eye, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatRelativeTime, formatNumber, getInitials } from "@/lib/utils";

export function PostGrid({ posts }: { posts: any[] }) {
  if (!posts.length) {
    return (
      <div className="py-16 text-center text-muted-foreground">
        <p>No posts found</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post, i) => (
        <PostCard key={post.id} post={post} index={i} />
      ))}
    </div>
  );
}

function PostCard({ post, index }: { post: any; index: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="group overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md"
    >
      {/* Cover Image */}
      <Link href={`/${post.slug}`} className="block overflow-hidden">
        <div className="relative aspect-video overflow-hidden bg-muted">
          {post.coverImage ? (
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
              <span className="text-4xl font-bold text-primary/20">{post.title[0]}</span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-4">
        {/* Category */}
        {post.category && (
          <Link href={`/category/${post.category.slug}`}>
            <Badge variant="secondary" className="mb-2 text-xs">
              {post.category.name}
            </Badge>
          </Link>
        )}

        {/* Title */}
        <Link href={`/${post.slug}`}>
          <h3 className="line-clamp-2 font-semibold leading-snug transition-colors group-hover:text-primary">
            {post.title}
          </h3>
        </Link>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p>
        )}

        {/* Meta */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={post.author?.image ?? undefined} />
              <AvatarFallback className="text-[10px]">{getInitials(post.author?.name)}</AvatarFallback>
            </Avatar>
            <span className="text-xs text-muted-foreground">{post.author?.name}</span>
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {post.readingTime}m
            </span>
            <span className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              {formatNumber(post.viewCount)}
            </span>
            <span>{formatRelativeTime(post.publishedAt)}</span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
