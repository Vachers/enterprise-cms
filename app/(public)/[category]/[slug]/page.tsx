import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostBySlug, getRelatedPosts, incrementViewCount } from "@/lib/db/queries/posts";
import { ArticlePage } from "@/components/public/article/article-page";
import { getBaseUrl } from "@/lib/utils";

interface PageProps {
  params: { category: string; slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getPostBySlug(params.slug);
  if (!post) return { title: "Not Found" };

  const baseUrl = getBaseUrl();
  const ogImage = post.ogImage ?? post.coverImage;

  return {
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt,
    keywords: post.seoKeywords ?? [],
    authors: post.author ? [{ name: post.author.name ?? "" }] : [],
    openGraph: {
      type: "article",
      title: post.seoTitle ?? post.title,
      description: post.seoDescription ?? post.excerpt ?? "",
      url: `${baseUrl}/${post.slug}`,
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: post.author?.name ? [post.author.name] : [],
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: post.title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle ?? post.title,
      description: post.seoDescription ?? post.excerpt ?? "",
      images: ogImage ? [ogImage] : [],
    },
    alternates: {
      canonical: `${baseUrl}/${post.slug}`,
    },
  };
}

export const revalidate = 60;

export default async function PostPage({ params }: PageProps) {
  const post = await getPostBySlug(params.slug);
  if (!post) notFound();

  const relatedPosts = await getRelatedPosts(post.id, post.categoryId, 4);

  // Track page view in the background
  incrementViewCount(post.id).catch(() => {});

  // JSON-LD structured data
  const baseUrl = getBaseUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage,
    author: {
      "@type": "Person",
      name: post.author?.name,
    },
    publisher: {
      "@type": "Organization",
      name: process.env.NEXT_PUBLIC_APP_NAME ?? "Enterprise CMS",
      url: baseUrl,
    },
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${baseUrl}/${post.slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ArticlePage post={post as any} relatedPosts={relatedPosts} />
    </>
  );
}
