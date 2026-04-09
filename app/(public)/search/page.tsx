import type { Metadata } from "next";
import { SearchPageClient } from "@/components/public/search/search-page-client";

export const metadata: Metadata = {
  title: "Search",
  description: "Search all articles and content",
};

export default function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string; category?: string };
}) {
  return (
    <SearchPageClient
      initialQuery={searchParams.q ?? ""}
      initialCategory={searchParams.category ?? ""}
    />
  );
}
