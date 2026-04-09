import type { Metadata } from "next";
import { Suspense } from "react";
import { getFeaturedPosts, getPublishedPosts, getTrendingPosts } from "@/lib/db/queries/posts";
import { getAllCategories } from "@/lib/db/queries/categories";
import { HeroSection } from "@/components/public/home/hero-section";
import { NewsTicker } from "@/components/public/home/news-ticker";
import { CategoryTabs } from "@/components/public/home/category-tabs";
import { PostGrid } from "@/components/public/home/post-grid";
import { TrendingSidebar } from "@/components/public/home/trending-sidebar";
import { NewsletterSignup } from "@/components/public/newsletter-signup";
import { Skeleton } from "@/components/ui/skeleton";
import { getCached, setCached, cacheKeys, CACHE_TTL } from "@/lib/cache/redis";

export const metadata: Metadata = {
  title: "Home",
  description: "Discover the latest articles, insights, and stories.",
};

export const revalidate = 60; // ISR — revalidate every 60 seconds

async function getHomeData() {
  const cacheKey = "homepage:data";
  const cached = await getCached<any>(cacheKey);
  if (cached) return cached;

  const [featuredPosts, posts, trendingPosts, categories] = await Promise.all([
    getFeaturedPosts(1),
    getPublishedPosts({ limit: 12 }),
    getTrendingPosts(8),
    getAllCategories(),
  ]);

  const data = { featuredPosts, posts, trendingPosts, categories };
  await setCached(cacheKey, data, CACHE_TTL.MEDIUM);
  return data;
}

export default async function HomePage() {
  const { featuredPosts, posts, trendingPosts, categories } = await getHomeData();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <HeroSection post={featuredPosts[0] ?? null} />

      {/* Breaking News Ticker */}
      <NewsTicker posts={posts.slice(0, 8)} />

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-8">
            {/* Category Tabs */}
            <CategoryTabs categories={categories} />

            {/* Post Grid */}
            <Suspense fallback={<PostGridSkeleton />}>
              <PostGrid posts={posts} />
            </Suspense>
          </div>

          {/* Sidebar */}
          <aside className="space-y-8">
            <TrendingSidebar posts={trendingPosts} />
            <NewsletterSignup />
          </aside>
        </div>
      </div>
    </div>
  );
}

function PostGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-video w-full rounded-lg" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}
