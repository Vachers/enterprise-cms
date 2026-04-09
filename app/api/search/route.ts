import { NextRequest, NextResponse } from "next/server";
import { searchPosts } from "@/lib/search/algolia";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") ?? "";
  const page = parseInt(searchParams.get("page") ?? "0");
  const category = searchParams.get("category") ?? "";

  if (!query.trim()) {
    return NextResponse.json({ hits: [], nbHits: 0, nbPages: 0, page: 0 });
  }

  const filters = category ? `category.slug:${category}` : undefined;
  const result = await searchPosts(query, { page, filters });
  return NextResponse.json(result);
}
