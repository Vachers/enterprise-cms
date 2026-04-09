"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, Eye, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatNumber } from "@/lib/utils";

export function HeroSection({ post }: { post: any }) {
  if (!post) {
    return (
      <div className="relative flex h-[60vh] items-center justify-center bg-gradient-to-br from-primary/20 via-background to-background">
        <div className="text-center">
          <h1 className="text-5xl font-bold tracking-tight">Welcome to Enterprise CMS</h1>
          <p className="mt-4 text-xl text-muted-foreground">Your world-class content platform</p>
        </div>
      </div>
    );
  }

  return (
    <section className="relative overflow-hidden">
      {/* Background Image */}
      <div className="relative h-[70vh] min-h-[500px]">
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
        ) : (
          <div className="h-full bg-gradient-to-br from-primary/30 via-purple-500/20 to-background" />
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />

        {/* Content */}
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-4 pb-12">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-3xl space-y-4"
            >
              {post.category && (
                <Badge className="bg-primary/90 hover:bg-primary">
                  {post.category.name}
                </Badge>
              )}

              <h1 className="text-4xl font-bold leading-tight tracking-tight text-white drop-shadow-lg sm:text-5xl md:text-6xl">
                {post.title}
              </h1>

              {post.excerpt && (
                <p className="text-lg text-white/80 line-clamp-2 drop-shadow">{post.excerpt}</p>
              )}

              <div className="flex items-center gap-4 text-sm text-white/70">
                {post.author && (
                  <span className="font-medium text-white">{post.author.name}</span>
                )}
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {post.readingTime} min read
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" />
                  {formatNumber(post.viewCount)}
                </span>
                <span>{formatDate(post.publishedAt)}</span>
              </div>

              <Button asChild size="lg" className="mt-2 group">
                <Link href={`/${post.slug}`}>
                  Read Article
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
