import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@/lib/auth/auth";
import { db, posts, users, comments } from "@/lib/db";
import { eq, count, gte, desc, sql } from "drizzle-orm";
import { DashboardStats } from "@/components/admin/dashboard/stats";
import { DashboardCharts } from "@/components/admin/dashboard/charts";
import { RecentActivity } from "@/components/admin/dashboard/recent-activity";
import { QuickActions } from "@/components/admin/dashboard/quick-actions";
import { SystemHealth } from "@/components/admin/dashboard/system-health";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Dashboard" };

async function getDashboardData() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalPostsResult,
    publishedPostsResult,
    draftPostsResult,
    totalUsersResult,
    pendingCommentsResult,
    recentPosts,
  ] = await Promise.all([
    db.select({ count: count() }).from(posts),
    db.select({ count: count() }).from(posts).where(eq(posts.status, "published")),
    db.select({ count: count() }).from(posts).where(eq(posts.status, "draft")),
    db.select({ count: count() }).from(users),
    db.select({ count: count() }).from(comments).where(eq(comments.status, "pending")),
    db
      .select({
        id: posts.id,
        title: posts.title,
        slug: posts.slug,
        status: posts.status,
        viewCount: posts.viewCount,
        createdAt: posts.createdAt,
      })
      .from(posts)
      .orderBy(desc(posts.createdAt))
      .limit(5),
  ]);

  // Calculate total views
  const viewsResult = await db
    .select({ total: sql<number>`sum(${posts.viewCount})` })
    .from(posts);

  return {
    stats: {
      totalPosts: totalPostsResult[0]?.count ?? 0,
      publishedPosts: publishedPostsResult[0]?.count ?? 0,
      draftPosts: draftPostsResult[0]?.count ?? 0,
      totalUsers: totalUsersResult[0]?.count ?? 0,
      pendingComments: pendingCommentsResult[0]?.count ?? 0,
      totalViews: viewsResult[0]?.total ?? 0,
    },
    recentPosts,
  };
}

export default async function DashboardPage() {
  const session = await auth();
  const data = await getDashboardData();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">Here's what's happening with your CMS today.</p>
      </div>

      <QuickActions />

      <Suspense fallback={<StatsGridSkeleton />}>
        <DashboardStats stats={data.stats} />
      </Suspense>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Suspense fallback={<ChartSkeleton />}>
            <DashboardCharts />
          </Suspense>
        </div>
        <div className="space-y-6">
          <Suspense fallback={<Skeleton className="h-64 w-full" />}>
            <RecentActivity posts={data.recentPosts} />
          </Suspense>
          <SystemHealth />
        </div>
      </div>
    </div>
  );
}

function StatsGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <Skeleton key={i} className="h-32 w-full rounded-lg" />
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return <Skeleton className="h-80 w-full rounded-lg" />;
}
