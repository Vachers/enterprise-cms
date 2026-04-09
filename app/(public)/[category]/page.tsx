import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/lib/db/queries/categories";
import { getPublishedPosts } from "@/lib/db/queries/posts";
import { PostGrid } from "@/components/public/home/post-grid";
import { getBaseUrl } from "@/lib/utils";

interface CategoryPageProps {
  params: { category: string };
  searchParams: { page?: string };
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const category = await getCategoryBySlug(params.category);
  if (!category) return { title: "Not Found" };

  const baseUrl = getBaseUrl();
  return {
    title: category.seoTitle ?? category.name,
    description: category.seoDescription ?? category.description,
    openGraph: {
      url: `${baseUrl}/category/${category.slug}`,
      title: category.name,
    },
    alternates: {
      canonical: `${baseUrl}/category/${category.slug}`,
    },
  };
}

export const revalidate = 60;

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const category = await getCategoryBySlug(params.category);
  if (!category) notFound();

  const page = parseInt(searchParams.page ?? "1");
  const posts = await getPublishedPosts({
    limit: 12,
    offset: (page - 1) * 12,
    categorySlug: params.category,
  });

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Category header */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold">{category.name}</h1>
        {category.description && (
          <p className="mt-2 text-lg text-muted-foreground">{category.description}</p>
        )}
        <p className="mt-1 text-sm text-muted-foreground">{category.postCount} posts</p>
      </div>

      {posts.length > 0 ? (
        <PostGrid posts={posts} />
      ) : (
        <div className="py-16 text-center text-muted-foreground">
          <p>No posts in this category yet.</p>
        </div>
      )}
    </div>
  );
}
