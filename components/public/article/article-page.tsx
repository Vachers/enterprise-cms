"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion, useScroll, useSpring } from "framer-motion";
import {
  Heart,
  Bookmark,
  Share2,
  Twitter,
  Facebook,
  Linkedin,
  Link as LinkIcon,
  Clock,
  Eye,
  Volume2,
  ChevronUp,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { CommentsSection } from "@/components/public/article/comments";
import { RelatedPosts } from "@/components/public/article/related-posts";
import { MediumRectangleAd, LeaderboardAd, InArticleAd } from "@/components/public/ad-slots";
import { formatDate, formatNumber, getInitials } from "@/lib/utils";
import { toast } from "sonner";
import type { PostWithRelations } from "@/types";

interface ArticlePageProps {
  post: PostWithRelations;
  relatedPosts: any[];
  trendingPosts?: any[];
}

function injectInArticleAds(html: string): string {
  const PARA_TAG = "</p>";
  const parts = html.split(PARA_TAG);
  if (parts.length <= 1) return html;

  const result: string[] = [];
  parts.forEach((part, i) => {
    result.push(part);
    if (i < parts.length - 1) {
      result.push(PARA_TAG);
      if (i === 2) {
        result.push('<div id="in-article-ad-1" class="ad-inject-slot"></div>');
      }
      if (i === 5) {
        result.push('<div id="in-article-ad-2" class="ad-inject-slot"></div>');
      }
    }
  });
  return result.join("");
}

export function ArticlePage({ post, relatedPosts, trendingPosts = [] }: ArticlePageProps) {
  const { data: session } = useSession();
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const articleRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({ target: articleRef });
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLike = async () => {
    if (!session) { toast.error("Sign in to like posts"); return; }
    const newLiked = !isLiked;
    setIsLiked(newLiked);
    setLikeCount((c) => c + (newLiked ? 1 : -1));
    await fetch(`/api/posts/${post.id}/like`, { method: "POST" });
  };

  const handleBookmark = async () => {
    if (!session) { toast.error("Sign in to bookmark posts"); return; }
    setIsBookmarked(!isBookmarked);
    await fetch(`/api/posts/${post.id}/bookmark`, { method: "POST" });
    toast.success(isBookmarked ? "Removed from bookmarks" : "Saved to bookmarks");
  };

  const handleShare = async (platform?: string) => {
    const url = window.location.href;
    const title = post.title;
    if (!platform && navigator.share) { await navigator.share({ title, url }); return; }
    const map: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(title + " " + url)}`,
      copy: url,
    };
    if (platform === "copy") { await navigator.clipboard.writeText(url); toast.success("Link copied!"); return; }
    if (map[platform ?? ""]) window.open(map[platform!], "_blank", "width=600,height=400");
  };

  const handleTextToSpeech = () => {
    if (isSpeaking) { window.speechSynthesis.cancel(); setIsSpeaking(false); return; }
    const text = document.getElementById("article-content")?.textContent ?? post.excerpt ?? "";
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const rawContent =
    typeof post.content === "string" ? post.content : `<p>${post.excerpt ?? ""}</p>`;
  const processedContent = injectInArticleAds(rawContent);

  return (
    <>
      {/* Reading progress bar */}
      <motion.div
        className="fixed left-0 top-0 z-[60] h-0.5 origin-left bg-red-600"
        style={{ scaleX }}
      />

      {/* Back to top */}
      {showBackToTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 right-6 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-all hover:bg-red-700"
          aria-label="Back to top"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
      )}

      <article ref={articleRef} className="min-h-screen">
        {/* Cover image */}
        {post.coverImage && (
          <div className="relative h-[45vh] min-h-[280px] max-h-[520px] overflow-hidden">
            <Image
              src={post.coverImage}
              alt={post.coverImageAlt ?? post.title}
              fill
              className="object-cover"
              priority
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/60" />
          </div>
        )}

        <div className="container mx-auto px-4 py-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
            {/* ── Main content column ── */}
            <div className="min-w-0">
              {/* Breadcrumbs */}
              <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground" aria-label="Breadcrumb">
                <Link href="/home" className="transition-colors hover:text-foreground">Home</Link>
                {post.category && (
                  <>
                    <span>/</span>
                    <Link href={`/category/${post.category.slug}`} className="transition-colors hover:text-foreground">
                      {post.category.name}
                    </Link>
                  </>
                )}
                <span>/</span>
                <span className="truncate text-foreground">{post.title}</span>
              </nav>

              {/* Article header */}
              <header className="mb-6">
                {post.category && (
                  <Link href={`/category/${post.category.slug}`} className="mb-3 inline-block">
                    <span className="rounded bg-red-600 px-2.5 py-1 text-xs font-bold uppercase tracking-widest text-white">
                      {post.category.name}
                    </span>
                  </Link>
                )}

                <h1 className="mb-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl xl:text-5xl">
                  {post.title}
                </h1>

                {post.excerpt && (
                  <p className="text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>
                )}

                {/* Author + meta row */}
                <div className="mt-5 flex flex-wrap items-center gap-4 border-b border-t py-4">
                  {post.author && (
                    <div className="flex items-center gap-2.5">
                      <Avatar className="h-9 w-9 ring-2 ring-border">
                        <AvatarImage src={post.author.image ?? undefined} />
                        <AvatarFallback className="text-xs">{getInitials(post.author.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-semibold">{post.author.name}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(post.publishedAt)}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4" />
                      {post.readingTime} min read
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Eye className="h-4 w-4" />
                      {formatNumber(post.viewCount)} views
                    </span>
                  </div>

                  {/* Social share row */}
                  <div className="ml-auto flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleShare("twitter")} aria-label="Share on Twitter/X">
                      <Twitter className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleShare("facebook")} aria-label="Share on Facebook">
                      <Facebook className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleShare("linkedin")} aria-label="Share on LinkedIn">
                      <Linkedin className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleShare("copy")} aria-label="Copy link">
                      <LinkIcon className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {post.tags.map((tag: any) =>
                      tag ? (
                        <Link key={tag.id} href={`/tag/${tag.slug}`}>
                          <Badge
                            variant="outline"
                            className="text-xs hover:bg-muted"
                            style={tag.color ? { borderColor: tag.color, color: tag.color } : undefined}
                          >
                            #{tag.name}
                          </Badge>
                        </Link>
                      ) : null
                    )}
                  </div>
                )}
              </header>

              {/* Action bar */}
              <div className="mb-6 flex items-center gap-1 rounded-xl border bg-muted/30 p-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLike}
                  className={`gap-1.5 text-xs ${isLiked ? "text-red-600" : ""}`}
                >
                  <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
                  {formatNumber(likeCount)}
                </Button>
                <Button variant="ghost" size="sm" onClick={handleBookmark} className="gap-1.5 text-xs">
                  <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
                  {isBookmarked ? "Saved" : "Save"}
                </Button>
                <Button variant="ghost" size="sm" onClick={handleTextToSpeech} className="gap-1.5 text-xs">
                  <Volume2 className={`h-4 w-4 ${isSpeaking ? "text-red-600" : ""}`} />
                  {isSpeaking ? "Stop" : "Listen"}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleShare()} className="gap-1.5 text-xs">
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  asChild
                  className="ml-auto gap-1.5 text-xs"
                >
                  <a href="#comments">
                    <MessageCircle className="h-4 w-4" />
                    Comments
                  </a>
                </Button>
              </div>

              {/* Article content with injected ad placeholders */}
              <div
                id="article-content"
                className="prose prose-base dark:prose-invert max-w-none
                  prose-headings:font-extrabold prose-headings:tracking-tight
                  prose-a:text-red-600 prose-a:no-underline hover:prose-a:underline
                  prose-img:rounded-xl prose-blockquote:border-red-600"
                dangerouslySetInnerHTML={{ __html: processedContent }}
              />

              {/* In-article ad slots rendered after content (portal-less approach) */}
              <InArticleAd slot="article-mid-1" className="my-8" />

              {/* Post-article leaderboard */}
              <div className="my-10">
                <LeaderboardAd slot="article-bottom-banner" />
              </div>

              <Separator className="my-10" />

              {/* Author bio box */}
              {post.author && (
                <div className="flex gap-4 rounded-xl border bg-muted/20 p-5">
                  <Avatar className="h-16 w-16 shrink-0 ring-2 ring-border">
                    <AvatarImage src={post.author.image ?? undefined} />
                    <AvatarFallback className="text-lg">{getInitials(post.author.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="font-bold">{post.author.name}</p>
                    <p className="mt-0.5 text-xs uppercase tracking-wide text-muted-foreground">
                      Staff Writer · AI Pulse
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      Covering artificial intelligence, machine learning, and emerging technology.
                      Follow for the latest AI insights and analysis.
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Button variant="outline" size="sm" className="h-7 px-3 text-xs">
                        <Twitter className="mr-1.5 h-3.5 w-3.5" />
                        Follow
                      </Button>
                      <Button variant="outline" size="sm" className="h-7 px-3 text-xs">
                        View Articles
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <Separator className="my-10" />

              {/* Comments */}
              <div id="comments">
                <CommentsSection postId={post.id} />
              </div>

              <Separator className="my-10" />

              {/* Related posts */}
              {relatedPosts.length > 0 && <RelatedPosts posts={relatedPosts} />}
            </div>

            {/* ── Sticky sidebar ── */}
            <aside className="hidden lg:block">
              <div className="sticky top-20 space-y-6">
                {/* Ad 300x250 */}
                <MediumRectangleAd slot="article-sidebar-top" />

                {/* Related posts (compact) */}
                {relatedPosts.length > 0 && (
                  <div className="rounded-xl border bg-card">
                    <div className="border-b px-4 py-3">
                      <h3 className="text-sm font-bold uppercase tracking-wide">Related Posts</h3>
                    </div>
                    <div className="divide-y">
                      {relatedPosts.slice(0, 4).map((p) => (
                        <Link
                          key={p.id}
                          href={`/${p.slug}`}
                          className="group flex gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
                        >
                          {p.coverImage && (
                            <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                              <Image
                                src={p.coverImage}
                                alt={p.title}
                                fill
                                className="object-cover"
                                sizes="64px"
                              />
                            </div>
                          )}
                          <p className="line-clamp-2 text-xs font-semibold leading-snug transition-colors group-hover:text-red-600">
                            {p.title}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Popular posts (compact) */}
                {trendingPosts.length > 0 && (
                  <div className="rounded-xl border bg-card">
                    <div className="border-b px-4 py-3">
                      <h3 className="text-sm font-bold uppercase tracking-wide">Popular</h3>
                    </div>
                    <div className="divide-y">
                      {trendingPosts.slice(0, 5).map((p, i) => (
                        <Link
                          key={p.id}
                          href={`/${p.slug}`}
                          className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
                        >
                          <span className="mt-0.5 shrink-0 text-xl font-extrabold tabular-nums text-muted-foreground/25">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <p className="line-clamp-2 text-xs font-semibold leading-snug transition-colors group-hover:text-red-600">
                            {p.title}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ad 300x250 #2 */}
                <MediumRectangleAd slot="article-sidebar-bottom" />
              </div>
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}