import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Eye } from "lucide-react";
import { LeaderboardAd } from "@/components/public/ad-slots";
import { formatRelativeTime, formatNumber } from "@/lib/utils";

interface CategorySectionProps {
  title: string;
  accentColor: string; // Tailwind text color class e.g. "text-red-600"
  borderColor: string; // Tailwind border color class e.g. "border-red-600"
  badgeBg: string;     // Tailwind bg class e.g. "bg-red-600"
  posts: any[];
  href: string;
  adSlot?: string;
  showAd?: boolean;
}

export function CategorySection({
  title,
  accentColor,
  borderColor,
  badgeBg,
  posts,
  href,
  adSlot,
  showAd = false,
}: CategorySectionProps) {
  if (!posts.length) return null;

  const displayed = posts.slice(0, 4);

  return (
    <section className="space-y-4">
      {/* Section header */}
      <div className={`flex items-center justify-between border-b-2 ${borderColor} pb-2`}>
        <h2 className={`text-lg font-extrabold uppercase tracking-tight ${accentColor}`}>
          {title}
        </h2>
        <Link
          href={href}
          className={`flex items-center gap-1 text-xs font-semibold transition-opacity hover:opacity-75 ${accentColor}`}
        >
          See All
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 4-card grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {displayed.map((post) => (
          <CategoryCard
            key={post.id}
            post={post}
            badgeBg={badgeBg}
            accentColor={accentColor}
          />
        ))}
      </div>

      {/* Optional 728x90 AdSense banner below */}
      {showAd && (
        <div className="pt-2">
          <LeaderboardAd slot={adSlot ?? `cat-${title.toLowerCase()}-banner`} />
        </div>
      )}
    </section>
  );
}

function CategoryCard({
  post,
  badgeBg,
  accentColor,
}: {
  post: any;
  badgeBg: string;
  accentColor: string;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      {/* Thumbnail */}
      <Link href={`/${post.slug}`} className="block overflow-hidden" tabIndex={-1} aria-hidden="true">
        <div className="relative aspect-[16/9] overflow-hidden bg-muted">
          {post.coverImage ? (
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
              <span className="text-4xl font-extrabold text-primary/15">{post.title?.[0]}</span>
            </div>
          )}
          {/* Category badge on image */}
          <div className="absolute left-2.5 top-2.5">
            <span
              className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white ${badgeBg}`}
            >
              {post.category?.name ?? title}
            </span>
          </div>
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3">
        <Link href={`/${post.slug}`}>
          <h3
            className={`line-clamp-2 text-sm font-bold leading-snug transition-colors group-hover:${accentColor.replace("text-", "text-")}`}
          >
            {post.title}
          </h3>
        </Link>

        {post.excerpt && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>
        )}

        {/* Meta */}
        <div className="mt-auto flex items-center gap-3 pt-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {post.readingTime} min
          </span>
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" />
            {formatNumber(post.viewCount)}
          </span>
          <span className="ml-auto">{formatRelativeTime(post.publishedAt)}</span>
        </div>
      </div>
    </article>
  );
}