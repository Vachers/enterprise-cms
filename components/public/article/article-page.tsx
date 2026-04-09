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
  MessageSquare,
  Volume2,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { CommentsSection } from "@/components/public/article/comments";
import { RelatedPosts } from "@/components/public/article/related-posts";
import { AdUnit } from "@/components/public/ad-unit";
import { formatDate, formatNumber, getInitials } from "@/lib/utils";
import { toast } from "sonner";
import type { PostWithRelations } from "@/types";

interface ArticlePageProps {
  post: PostWithRelations;
  relatedPosts: any[];
}

export function ArticlePage({ post, relatedPosts }: ArticlePageProps) {
  const { data: session } = useSession();
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const articleRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({ target: articleRef });
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const handleLike = async () => {
    if (!session) {
      toast.error("Sign in to like posts");
      return;
    }

    const newLiked = !isLiked;
    setIsLiked(newLiked);
    setLikeCount((c) => c + (newLiked ? 1 : -1));

    await fetch(`/api/posts/${post.id}/like`, { method: "POST" });
  };

  const handleBookmark = async () => {
    if (!session) {
      toast.error("Sign in to bookmark posts");
      return;
    }
    setIsBookmarked(!isBookmarked);
    await fetch(`/api/posts/${post.id}/bookmark`, { method: "POST" });
    toast.success(isBookmarked ? "Removed from bookmarks" : "Saved to bookmarks");
  };

  const handleShare = async (platform?: string) => {
    const url = window.location.href;
    const title = post.title;

    if (!platform) {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
    }

    const shareUrls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      copy: url,
    };

    if (platform === "copy") {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied!");
      return;
    }

    if (shareUrls[platform ?? ""]) {
      window.open(shareUrls[platform!], "_blank", "width=600,height=400");
    }
  };

  const handleTextToSpeech = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const text = document.getElementById("article-content")?.textContent ?? post.excerpt ?? "";
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  return (
    <>
      {/* Reading progress bar */}
      <motion.div
        className="fixed left-0 top-0 z-50 h-1 bg-primary origin-left"
        style={{ scaleX }}
      />

      <article ref={articleRef} className="min-h-screen">
        {/* Cover Image */}
        {post.coverImage && (
          <div className="relative h-[50vh] overflow-hidden">
            <Image
              src={post.coverImage}
              alt={post.coverImageAlt ?? post.title}
              fill
              className="object-cover"
              priority
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/80" />
          </div>
        )}

        <div className="container mx-auto px-4 py-8">
          <div className="mx-auto max-w-4xl">
            {/* Breadcrumbs */}
            <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground" aria-label="Breadcrumb">
              <Link href="/home" className="hover:text-foreground">Home</Link>
              {post.category && (
                <>
                  <span>/</span>
                  <Link href={`/category/${post.category.slug}`} className="hover:text-foreground">
                    {post.category.name}
                  </Link>
                </>
              )}
              <span>/</span>
              <span className="truncate text-foreground">{post.title}</span>
            </nav>

            {/* Header */}
            <header className="mb-8">
              {post.category && (
                <Link href={`/category/${post.category.slug}`}>
                  <Badge className="mb-4">{post.category.name}</Badge>
                </Link>
              )}

              <h1 className="mb-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                {post.title}
              </h1>

              {post.excerpt && (
                <p className="text-xl text-muted-foreground leading-relaxed">{post.excerpt}</p>
              )}

              {/* Meta */}
              <div className="mt-6 flex flex-wrap items-center gap-4">
                {post.author && (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={post.author.image ?? undefined} />
                      <AvatarFallback>{getInitials(post.author.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{post.author.name}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(post.publishedAt)}</p>
                    </div>
                  </div>
                )}
                <Separator orientation="vertical" className="h-8" />
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {post.readingTime} min read
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Eye className="h-4 w-4" />
                    {formatNumber(post.viewCount)}
                  </span>
                </div>
              </div>

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {post.tags.map((tag) =>
                    tag ? (
                      <Link key={tag.id} href={`/tag/${tag.slug}`}>
                        <Badge
                          variant="outline"
                          style={{ borderColor: tag.color, color: tag.color }}
                        >
                          {tag.name}
                        </Badge>
                      </Link>
                    ) : null
                  )}
                </div>
              )}
            </header>

            {/* Action bar */}
            <div className="mb-8 flex items-center gap-2 rounded-xl border bg-muted/30 p-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLike}
                className={isLiked ? "text-red-500" : ""}
              >
                <Heart className={`mr-1.5 h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
                {formatNumber(likeCount)}
              </Button>

              <Button variant="ghost" size="sm" onClick={handleBookmark}>
                <Bookmark className={`mr-1.5 h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
                Save
              </Button>

              <Button variant="ghost" size="sm" onClick={handleTextToSpeech}>
                <Volume2 className={`mr-1.5 h-4 w-4 ${isSpeaking ? "text-primary" : ""}`} />
                {isSpeaking ? "Stop" : "Listen"}
              </Button>

              <Separator orientation="vertical" className="h-6" />

              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleShare("twitter")} aria-label="Share on Twitter">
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

            {/* Top ad */}
            <AdUnit slot="in-article-1" className="mb-8" />

            {/* Article content */}
            <div
              id="article-content"
              className="prose prose-lg dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{
                __html:
                  typeof post.content === "string"
                    ? post.content
                    : `<p>${post.excerpt ?? ""}</p>`,
              }}
            />

            {/* Bottom ad */}
            <AdUnit slot="in-article-2" className="mt-8" />

            <Separator className="my-12" />

            {/* Author bio */}
            {post.author && (
              <div className="flex items-start gap-4 rounded-xl border p-6">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={post.author.image ?? undefined} />
                  <AvatarFallback className="text-lg">{getInitials(post.author.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{post.author.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Author at Enterprise CMS
                  </p>
                </div>
              </div>
            )}

            <Separator className="my-12" />

            {/* Comments */}
            <CommentsSection postId={post.id} />

            <Separator className="my-12" />

            {/* Related posts */}
            {relatedPosts.length > 0 && <RelatedPosts posts={relatedPosts} />}
          </div>
        </div>
      </article>
    </>
  );
}
