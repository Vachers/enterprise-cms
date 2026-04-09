"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Search, Loader2, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelativeTime } from "@/lib/utils";

interface SearchPageClientProps {
  initialQuery: string;
  initialCategory: string;
}

export function SearchPageClient({ initialQuery, initialCategory }: SearchPageClientProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setTotal(0);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.hits ?? []);
      setTotal(data.nbHits ?? 0);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => {
      doSearch(query);
      if (query) {
        router.replace(`/search?q=${encodeURIComponent(query)}`, { scroll: false });
      }
    }, 300);
    return () => clearTimeout(debounce);
  }, [query, doSearch, router]);

  useEffect(() => {
    if (initialQuery) doSearch(initialQuery);
  }, []);

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-bold">Search</h1>

      {/* Search input */}
      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        {loading && (
          <Loader2 className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search articles, topics, categories..."
          className="h-14 rounded-xl pl-12 pr-12 text-base shadow-sm"
          autoFocus
        />
      </div>

      {/* Results */}
      {query && !loading && (
        <p className="mb-6 text-sm text-muted-foreground">
          {total} result{total !== 1 ? "s" : ""} for &ldquo;{query}&rdquo;
        </p>
      )}

      {loading && (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-4 rounded-xl border p-4">
              <Skeleton className="h-20 w-28 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="space-y-4">
          {results.map((result) => (
            <Link
              key={result.objectID}
              href={`/${result.slug}`}
              className="flex gap-4 rounded-xl border bg-card p-4 transition-shadow hover:shadow-md"
            >
              {result.coverImage && (
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg">
                  <Image
                    src={result.coverImage}
                    alt={result.title}
                    fill
                    className="object-cover"
                    sizes="112px"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h3
                  className="font-semibold leading-snug"
                  dangerouslySetInnerHTML={{
                    __html: result._highlightResult?.title?.value ?? result.title,
                  }}
                />
                {result.excerpt && (
                  <p
                    className="mt-1 line-clamp-2 text-sm text-muted-foreground"
                    dangerouslySetInnerHTML={{
                      __html: result._highlightResult?.excerpt?.value ?? result.excerpt,
                    }}
                  />
                )}
                <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                  {result.category && (
                    <Badge variant="secondary" className="text-[10px]">
                      {result.category.name}
                    </Badge>
                  )}
                  {result.publishedAt && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatRelativeTime(result.publishedAt)}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!loading && query && results.length === 0 && (
        <div className="py-16 text-center">
          <Search className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30" />
          <h2 className="font-semibold">No results found</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Try different keywords or check the spelling
          </p>
        </div>
      )}

      {!query && (
        <div className="py-16 text-center text-muted-foreground">
          <Search className="mx-auto mb-4 h-12 w-12 opacity-30" />
          <p>Start typing to search...</p>
        </div>
      )}
    </div>
  );
}
