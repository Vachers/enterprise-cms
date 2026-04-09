import type { Metadata } from "next";
import { db, media } from "@/lib/db";
import { desc } from "drizzle-orm";
import { MediaLibrary } from "@/components/admin/media/media-library";

export const metadata: Metadata = { title: "Media Library" };

export default async function MediaPage() {
  const files = await db
    .select()
    .from(media)
    .orderBy(desc(media.createdAt))
    .limit(50);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Media Library</h2>
        <p className="text-muted-foreground">Manage images and files</p>
      </div>
      <MediaLibrary files={files} />
    </div>
  );
}
