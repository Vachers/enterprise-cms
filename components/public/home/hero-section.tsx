"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, Eye, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatNumber } from "@/lib/utils";

const CATEGORY_COLORS: Record<string, string> = {
  news: "bg-red-600",
  "how-to": "bg-blue-600",
  tools: "bg-emerald-600",
  regulations: "bg-orange-600",
};

function getCategoryColor(slug?: string) {
  if (!slug) return "bg-red-600";
  return CATEGORY_COLORS[slug.toLowerCase()] ?? "bg-red-600";
}

const fallbackPosts = [
  {
    id: "1",
    title: "Anthropic Launches Claude 4: The Most Capable AI Model Yet",
    excerpt:
      "The new model beats GPT-4o on every major benchmark, with breakthroughs in reasoning, coding, and multimodal understanding.",
    slug: "#",
    coverImage: null,
    category: { name: "News", slug: "news" },
    author: { name: "Editorial Team", image: null },
    readingTime: 5,
    viewCount: 48200,
    publishedAt: new Date(),
  },
  {
    id: "2",
    title: "How to Build a Production-Ready RAG System with LangChain",
    excerpt: "Step-by-step guide to building retrieval-augmented generation pipelines that scale.",
    slug: "#",
    coverImage: null,
    category: { name: "How-To", slug: "how-to" },
    author: { name: "Dev Team", image: null },
    readingTime: 12,
    viewCount: 21300,
    publishedAt: new Date(),
  },
  {
    id: "3",
    title: "EU AI Act: What Every Developer Needs to Know in 2025",
    excerpt:
      "A practical breakdown of compliance requirements, timelines, and how to prepare your AI products.",
    slug: "#",
    coverImage: null,
    category: { name: "Regulations", slug: "regulations" },
    author: { name: "Policy Desk", image: null },
    readingTime: 8,
    viewCount: 15900,
    publishedAt: new Date(),
  },
];

export function HeroSection({ posts }: { posts: any[] }) {
  const slides = posts.length >= 3 ? posts.slice(0, 3) : fallbackPosts;
  const [featured, second, third] = slides;

  return (
    <section className="border-b bg-background">
      <div className="container mx-auto px-4 py-6">
        <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          {/* Featured (left, 2/3) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <FeaturedCard post={featured} large />
          </motion.div>

          {/* Right column: 2 smaller cards */}
          <div className="flex flex-col gap-4">
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="flex-1"
            >
              <FeaturedCard post={second} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="flex-1"
            >
              <FeaturedCard post={third} />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturedCard({ post, large = false }: { post: any; large?: boolean }) {
  const categoryColor = getCategoryColor(post.category?.slug);

  return (
    <Link
      href={`/${post.slug}`}
      className={`group relative flex overflow-hidden rounded-xl border bg-muted transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 ${large ? "h-[420px] lg:h-[480px]" : "h-48 lg:h-[228px]"}`}
    >
      {/* Background image */}
      {post.coverImage ? (
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          sizes={large ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 1024px) 100vw, 33vw"}
          priority={large}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900">
          <div className="absolute inset-0 opacity-10">
            {/* Grid pattern */}
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id={`grid-${post.id}`} width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill={`url(#grid-${post.id})`} />
            </svg>
          </div>
        </div>
      )}

      {/* Gradient overlay — stronger at bottom */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />

      {/* Category badge — top left */}
      {post.category && (
        <div className="absolute left-3 top-3 z-10">
          <span
            className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white ${categoryColor}`}
          >
            {post.category.name}
          </span>
        </div>
      )}

      {/* Content — bottom overlay */}
      <div className="absolute bottom-0 left-0 right-0 z-10 p-4">
        <h2
          className={`font-extrabold leading-tight text-white drop-shadow-sm transition-all group-hover:text-white/90 ${
            large
              ? "mb-2 text-2xl lg:text-3xl line-clamp-3"
              : "mb-1.5 text-base lg:text-lg line-clamp-2"
          }`}
        >
          {post.title}
        </h2>

        {large && post.excerpt && (
          <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-white/75">{post.excerpt}</p>
        )}

        <div className="flex items-center gap-3 text-xs text-white/60">
          {post.author?.name && (
            <span className="font-semibold text-white/80">{post.author.name}</span>
          )}
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {formatDate(post.publishedAt)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {post.readingTime} min
          </span>
          {large && (
            <span className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              {formatNumber(post.viewCount)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}