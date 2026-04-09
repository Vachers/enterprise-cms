import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostEditor } from "@/components/admin/posts/post-editor";
import { getPostById } from "@/lib/db/queries/posts";
import { getAllCategories } from "@/lib/db/queries/categories";
import { getAllTags } from "@/lib/db/queries/tags";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const post = await getPostById(params.id);
  return { title: post ? `Edit: ${post.title}` : "Edit Post" };
}

export default async function EditPostPage({ params }: { params: { id: string } }) {
  const [post, categories, tags] = await Promise.all([
    getPostById(params.id),
    getAllCategories(),
    getAllTags(),
  ]);

  if (!post) notFound();

  return (
    <PostEditor
      mode="edit"
      post={post as any}
      categories={categories}
      tags={tags}
    />
  );
}
