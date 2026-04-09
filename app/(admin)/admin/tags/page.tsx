import type { Metadata } from "next";
import { getAllTags } from "@/lib/db/queries/tags";
import { TagManager } from "@/components/admin/tags/tag-manager";

export const metadata: Metadata = { title: "Tags" };

export default async function TagsPage() {
  const tags = await getAllTags();
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Tags</h2>
        <p className="text-muted-foreground">Create and manage post tags</p>
      </div>
      <TagManager tags={tags} />
    </div>
  );
}
