import { useState, useCallback, useRef } from "react";
import { useInView } from "react-intersection-observer";

export function useInfiniteScroll<T>(
  fetchFn: (page: number) => Promise<{ data: T[]; hasMore: boolean }>,
  initialData: T[] = []
) {
  const [data, setData] = useState<T[]>(initialData);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const pageRef = useRef(page);

  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: false,
  });

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const nextPage = pageRef.current + 1;
      const result = await fetchFn(nextPage);
      setData((prev) => [...prev, ...result.data]);
      setHasMore(result.hasMore);
      pageRef.current = nextPage;
      setPage(nextPage);
    } catch (err) {
      console.error("Infinite scroll error:", err);
    } finally {
      setLoading(false);
    }
  }, [fetchFn, loading, hasMore]);

  // Auto-load when bottom is in view
  if (inView && hasMore && !loading) {
    loadMore();
  }

  return { data, loading, hasMore, ref, loadMore };
}
