import type { Metadata } from "next";
import { PostEditor } from "@/components/admin/posts/post-editor";
import { getAllCategories } from "@/lib/db/queries/categories";
import { getAllTags } from "@/lib/db/queries/tags";

export const metadata: Metadata = { title: "New Post" };

export default async function NewPostPage() {
  const [categories, tags] = await Promise.all([getAllCategories(), getAllTags()]);

  return (
    <PostEditor
      mode="create"
      categories={categories}
      tags={tags}
    />
  );
}
