import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTagBySlug } from "@/lib/db/queries/tags";
import { getPublishedPosts } from "@/lib/db/queries/posts";
import { PostGrid } from "@/components/public/home/post-grid";
import { Badge } from "@/components/ui/badge";

export async function generateMetadata({ params }: { params: { tag: string } }): Promise<Metadata> {
  const tag = await getTagBySlug(params.tag);
  if (!tag) return { title: "Not Found" };
  return { title: `Posts tagged: ${tag.name}`, description: tag.description ?? `All posts tagged with ${tag.name}` };
}

export const revalidate = 60;

export default async function TagPage({ params }: { params: { tag: string } }) {
  const tag = await getTagBySlug(params.tag);
  if (!tag) notFound();

  const posts = await getPublishedPosts({ limit: 12, tagSlug: params.tag });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-10 flex items-center gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Badge style={{ backgroundColor: tag.color, borderColor: tag.color }}>
              {tag.name}
            </Badge>
          </div>
          <h1 className="text-4xl font-bold">Posts tagged: {tag.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{tag.postCount} posts</p>
        </div>
      </div>

      {posts.length > 0 ? (
        <PostGrid posts={posts} />
      ) : (
        <div className="py-16 text-center text-muted-foreground">
          <p>No posts with this tag yet.</p>
        </div>
      )}
    </div>
  );
}
