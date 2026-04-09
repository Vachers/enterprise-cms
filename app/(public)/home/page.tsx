import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getFeaturedPosts,
  getPublishedPosts,
  getTrendingPosts,
} from "@/lib/db/queries/posts";
import { getAllCategories } from "@/lib/db/queries/categories";
import { HeroSection } from "@/components/public/home/hero-section";
import { NewsTicker } from "@/components/public/home/news-ticker";
import { PostGrid } from "@/components/public/home/post-grid";
import { CategorySection } from "@/components/public/home/category-section";
import { PublicSidebar } from "@/components/public/sidebar";
import { MobileAd } from "@/components/public/ad-slots";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "AI Pulse — Latest AI News, Guides & Tool Reviews",
  description:
    "Stay ahead of artificial intelligence. Breaking AI news, in-depth how-to guides, tool reviews, and regulatory updates — updated daily.",
};

export const revalidate = 60;

export default async function HomePage() {
  const [featuredPosts, posts, trendingPosts] = await Promise.all([
    getFeaturedPosts(3),
    getPublishedPosts({ limit: 24 }),
    getTrendingPosts(10),
  ]);

  // Partition posts by category slug for CategorySection blocks
  function byCategory(slug: string, limit = 4) {
    return posts.filter(
      (p: any) => p.category?.slug?.toLowerCase() === slug
    ).slice(0, limit);
  }

  const newsPosts        = byCategory("news");
  const howToPosts       = byCategory("how-to");
  const toolsPosts       = byCategory("tools");
  const regulationsPosts = byCategory("regulations");

  // Fallback: if a category has fewer than 2 posts, fill from general pool
  function withFallback(arr: any[], limit = 4) {
    if (arr.length >= 2) return arr;
    return posts.slice(0, limit);
  }

  // Latest 5 for sidebar
  const latestPosts = posts.slice(0, 5);

  return (
    <div className="min-h-screen">
      {/* Hero split layout */}
      <HeroSection posts={featuredPosts} />

      {/* Breaking news ticker */}
      <NewsTicker posts={posts.slice(0, 10)} />

      {/* Mobile ad banner */}
      <div className="container mx-auto px-4 pt-4">
        <MobileAd slot="home-mobile-top" />
      </div>

      {/* Main content + sidebar */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">

          {/* ── Left: main feed ── */}
          <main className="min-w-0 space-y-12">
            {/* AI News section */}
            <Suspense fallback={<CategorySkeleton />}>
              <CategorySection
                title="AI News"
                accentColor="text-red-600"
                borderColor="border-red-600"
                badgeBg="bg-red-600"
                posts={withFallback(newsPosts)}
                href="/category/news"
                showAd
                adSlot="home-news-banner"
              />
            </Suspense>

            {/* How-To section */}
            <Suspense fallback={<CategorySkeleton />}>
              <CategorySection
                title="How-To Guides"
                accentColor="text-blue-600"
                borderColor="border-blue-600"
                badgeBg="bg-blue-600"
                posts={withFallback(howToPosts)}
                href="/category/how-to"
                showAd
                adSlot="home-howto-banner"
              />
            </Suspense>

            {/* Tools section */}
            <Suspense fallback={<CategorySkeleton />}>
              <CategorySection
                title="AI Tools"
                accentColor="text-emerald-600"
                borderColor="border-emerald-600"
                badgeBg="bg-emerald-600"
                posts={withFallback(toolsPosts)}
                href="/category/tools"
                showAd={false}
              />
            </Suspense>

            {/* Regulations section */}
            {withFallback(regulationsPosts).length > 0 && (
              <Suspense fallback={<CategorySkeleton />}>
                <CategorySection
                  title="Regulations"
                  accentColor="text-orange-600"
                  borderColor="border-orange-600"
                  badgeBg="bg-orange-600"
                  posts={withFallback(regulationsPosts)}
                  href="/category/regulations"
                  showAd={false}
                />
              </Suspense>
            )}

            {/* Latest posts list (all) */}
            <Suspense fallback={<ListSkeleton />}>
              <PostGrid posts={posts.slice(0, 15)} />
            </Suspense>
          </main>

          {/* ── Right: sticky sidebar ── */}
          <PublicSidebar
            trendingPosts={trendingPosts}
            latestPosts={latestPosts}
          />
        </div>
      </div>
    </div>
  );
}

/* ── Skeleton helpers ── */
function CategorySkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b pb-2">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-4 w-14" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="aspect-video w-full rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="divide-y">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex gap-4 py-4">
          <Skeleton className="h-20 w-28 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-2 pt-1">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}