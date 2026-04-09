import algoliasearch from "algoliasearch";
import type { Post, Category, Tag } from "@/lib/db/schema";

const client = algoliasearch(
  process.env.ALGOLIA_APP_ID!,
  process.env.ALGOLIA_API_KEY!
);

const INDEX_NAME = process.env.ALGOLIA_INDEX_NAME ?? "cms_posts";

export type AlgoliaRecord = {
  objectID: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  coverImage?: string;
  category?: { id: string; name: string; slug: string };
  tags?: { id: string; name: string; slug: string }[];
  author?: { id: string; name: string };
  publishedAt?: string;
  viewCount?: number;
  readingTime?: number;
};

export async function indexPost(post: AlgoliaRecord) {
  try {
    await client.initIndex(INDEX_NAME).saveObject(post);
  } catch (err) {
    console.error("Algolia indexPost error:", err);
  }
}

export async function removePost(postId: string) {
  try {
    await client.initIndex(INDEX_NAME).deleteObject(postId);
  } catch (err) {
    console.error("Algolia removePost error:", err);
  }
}

export async function searchPosts(query: string, options?: {
  page?: number;
  hitsPerPage?: number;
  filters?: string;
}) {
  try {
    const index = client.initIndex(INDEX_NAME);
    const result = await index.search<AlgoliaRecord>(query, {
      page: options?.page ?? 0,
      hitsPerPage: options?.hitsPerPage ?? 10,
      filters: options?.filters,
      attributesToHighlight: ["title", "excerpt"],
      highlightPreTag: '<mark class="bg-yellow-200 dark:bg-yellow-800">',
      highlightPostTag: "</mark>",
    });
    return result;
  } catch (err) {
    console.error("Algolia search error:", err);
    return { hits: [], nbHits: 0, nbPages: 0, page: 0 };
  }
}

export async function configureIndex() {
  try {
    const index = client.initIndex(INDEX_NAME);
    await index.setSettings({
      searchableAttributes: ["title", "excerpt", "content", "tags.name", "category.name"],
      attributesForFaceting: ["category.slug", "tags.slug"],
      ranking: [
        "typo",
        "geo",
        "words",
        "filters",
        "proximity",
        "attribute",
        "exact",
        "custom",
      ],
      customRanking: ["desc(viewCount)", "desc(publishedAt)"],
      attributesToRetrieve: [
        "objectID",
        "title",
        "slug",
        "excerpt",
        "coverImage",
        "category",
        "tags",
        "author",
        "publishedAt",
        "viewCount",
        "readingTime",
      ],
    });
  } catch (err) {
    console.error("Algolia configureIndex error:", err);
  }
}
