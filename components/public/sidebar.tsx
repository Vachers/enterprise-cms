"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { TrendingUp, Clock, ArrowRight, Mail, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MediumRectangleAd } from "@/components/public/ad-slots";
import { formatRelativeTime, formatNumber } from "@/lib/utils";
import { toast } from "sonner";

interface SidebarProps {
  trendingPosts: any[];
  latestPosts: any[];
}

export function PublicSidebar({ trendingPosts, latestPosts }: SidebarProps) {
  return (
    <aside className="space-y-6">
      {/* Popular This Week */}
      <PopularWidget posts={trendingPosts} />

      {/* Ad 300x250 #1 */}
      <MediumRectangleAd slot="sidebar-top" />

      {/* Latest News */}
      <LatestWidget posts={latestPosts} />

      {/* Ad 300x250 #2 */}
      <MediumRectangleAd slot="sidebar-mid" />

      {/* Newsletter */}
      <NewsletterWidget />
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Popular This Week widget                                             */
/* ------------------------------------------------------------------ */
function PopularWidget({ posts }: { posts: any[] }) {
  const items = posts.slice(0, 8);

  return (
    <div className="rounded-xl border bg-card">
      {/* Header */}
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <TrendingUp className="h-4 w-4 text-red-600" />
        <h3 className="text-sm font-bold uppercase tracking-wide">Popular This Week</h3>
      </div>

      <div className="divide-y">
        {items.map((post, i) => (
          <Link
            key={post.id}
            href={`/${post.slug}`}
            className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
          >
            {/* Rank number */}
            <span
              className={`mt-0.5 shrink-0 text-2xl font-extrabold leading-none tabular-nums ${
                i === 0
                  ? "text-red-600"
                  : i === 1
                  ? "text-orange-500"
                  : i === 2
                  ? "text-yellow-500"
                  : "text-muted-foreground/30"
              }`}
            >
              {String(i + 1).padStart(2, "0")}
            </span>

            {/* Title + meta */}
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-semibold leading-snug transition-colors group-hover:text-red-600">
                {post.title}
              </p>
              <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                {post.category && (
                  <span className="font-medium">{post.category.name}</span>
                )}
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {post.readingTime} min
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="border-t px-4 py-2.5">
        <Link
          href="/home"
          className="flex items-center justify-center gap-1 text-xs font-semibold text-red-600 transition-colors hover:text-red-700"
        >
          View all trending
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Latest News widget                                                   */
/* ------------------------------------------------------------------ */
function LatestWidget({ posts }: { posts: any[] }) {
  const items = posts.slice(0, 6);

  return (
    <div className="rounded-xl border bg-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h3 className="text-sm font-bold uppercase tracking-wide">Latest News</h3>
        <Link href="/home" className="text-[11px] font-semibold text-red-600 hover:text-red-700">
          See all
        </Link>
      </div>

      <div className="divide-y">
        {items.map((post) => (
          <Link
            key={post.id}
            href={`/${post.slug}`}
            className="group flex gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
          >
            {/* Thumbnail */}
            <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
              {post.coverImage ? (
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="80px"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
                  <span className="text-xl font-extrabold text-primary/20">{post.title?.[0]}</span>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-xs font-semibold leading-snug transition-colors group-hover:text-red-600">
                {post.title}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {formatRelativeTime(post.publishedAt)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Newsletter widget                                                    */
/* ------------------------------------------------------------------ */
function NewsletterWidget() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setSubmitted(true);
        toast.success("You're subscribed to AI Pulse!");
      } else {
        toast.error("Failed to subscribe. Please try again.");
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border bg-gradient-to-br from-red-600 to-red-700 p-5 text-white">
      <div className="mb-3 flex items-center gap-2">
        <Mail className="h-5 w-5" />
        <h3 className="font-bold">AI Pulse Newsletter</h3>
      </div>

      {submitted ? (
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <CheckCircle className="h-8 w-8 text-white/90" />
          <p className="font-semibold">You&apos;re in!</p>
          <p className="text-sm text-white/80">
            Weekly AI insights delivered to your inbox.
          </p>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm leading-relaxed text-white/85">
            Get the latest AI news, tutorials, and tool reviews — every week, no spam.
          </p>
          <form onSubmit={handleSubmit} className="space-y-2">
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-9 border-white/30 bg-white/10 text-sm text-white placeholder:text-white/50 focus-visible:ring-white/50"
            />
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-red-600 font-semibold hover:bg-white/90 disabled:opacity-70"
            >
              {loading ? "Subscribing…" : "Subscribe Free"}
            </Button>
          </form>
          <p className="mt-2 text-center text-[10px] text-white/60">
            No spam. Unsubscribe any time.
          </p>
        </>
      )}
    </div>
  );
}