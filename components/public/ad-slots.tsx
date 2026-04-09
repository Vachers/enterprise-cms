"use client";

import { cn } from "@/lib/utils";
import { AdUnit } from "@/components/public/ad-unit";

interface AdSlotProps {
  slot: string;
  adSenseSlot?: string;
  className?: string;
}

// Shared label shown above every ad
function AdLabel() {
  return (
    <p className="mb-1 text-center text-[9px] font-medium uppercase tracking-widest text-muted-foreground/50 select-none">
      Advertisement
    </p>
  );
}

// Placeholder shown when no AdSense publisher ID is configured
function AdPlaceholder({ width, height, label }: { width: number; height: number; label: string }) {
  return (
    <div
      className="flex items-center justify-center rounded border border-dashed border-border bg-muted/40"
      style={{ width: "100%", minHeight: height, maxWidth: width }}
      aria-label="Ad placeholder"
    >
      <span className="text-xs text-muted-foreground/60">{label}</span>
    </div>
  );
}

/**
 * 728 × 90 — Leaderboard banner
 * Use below section headers or between content blocks.
 */
export function LeaderboardAd({ slot, adSenseSlot, className }: AdSlotProps) {
  const publisherId = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;

  return (
    <div className={cn("w-full overflow-hidden", className)}>
      <AdLabel />
      {publisherId && adSenseSlot ? (
        <AdUnit slot={slot} adSenseSlot={adSenseSlot} />
      ) : (
        <AdPlaceholder width={728} height={90} label="728 × 90 — Leaderboard" />
      )}
    </div>
  );
}

/**
 * 300 × 250 — Medium Rectangle
 * Standard sidebar ad unit.
 */
export function MediumRectangleAd({ slot, adSenseSlot, className }: AdSlotProps) {
  const publisherId = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;

  return (
    <div className={cn("w-full overflow-hidden", className)}>
      <AdLabel />
      {publisherId && adSenseSlot ? (
        <AdUnit slot={slot} adSenseSlot={adSenseSlot} />
      ) : (
        <div
          className="mx-auto flex items-center justify-center rounded border border-dashed border-border bg-muted/40"
          style={{ width: 300, height: 250 }}
          aria-label="Ad placeholder"
        >
          <span className="text-xs text-muted-foreground/60">300 × 250 — Medium Rectangle</span>
        </div>
      )}
    </div>
  );
}

/**
 * 336 × 280 — Large Rectangle / In-Article
 * Inject between article paragraphs.
 */
export function InArticleAd({ slot, adSenseSlot, className }: AdSlotProps) {
  const publisherId = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;

  return (
    <div className={cn("my-6 w-full overflow-hidden", className)}>
      <AdLabel />
      {publisherId && adSenseSlot ? (
        <AdUnit slot={slot} adSenseSlot={adSenseSlot} />
      ) : (
        <div
          className="mx-auto flex items-center justify-center rounded border border-dashed border-border bg-muted/40"
          style={{ width: "100%", minHeight: 280, maxWidth: 336 }}
          aria-label="Ad placeholder"
        >
          <span className="text-xs text-muted-foreground/60">336 × 280 — In-Article</span>
        </div>
      )}
    </div>
  );
}

/**
 * 320 × 50 — Mobile Banner
 * Shown only on mobile screens.
 */
export function MobileAd({ slot, adSenseSlot, className }: AdSlotProps) {
  const publisherId = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;

  return (
    <div className={cn("w-full overflow-hidden sm:hidden", className)}>
      <AdLabel />
      {publisherId && adSenseSlot ? (
        <AdUnit slot={slot} adSenseSlot={adSenseSlot} />
      ) : (
        <div
          className="mx-auto flex items-center justify-center rounded border border-dashed border-border bg-muted/40"
          style={{ width: "100%", height: 50 }}
          aria-label="Ad placeholder"
        >
          <span className="text-xs text-muted-foreground/60">320 × 50 — Mobile Banner</span>
        </div>
      )}
    </div>
  );
}

/**
 * 300 × 600 — Half Page / Large Sidebar
 * Use for premium sidebar placements.
 */
export function HalfPageAd({ slot, adSenseSlot, className }: AdSlotProps) {
  const publisherId = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;

  return (
    <div className={cn("w-full overflow-hidden", className)}>
      <AdLabel />
      {publisherId && adSenseSlot ? (
        <AdUnit slot={slot} adSenseSlot={adSenseSlot} />
      ) : (
        <div
          className="mx-auto flex items-center justify-center rounded border border-dashed border-border bg-muted/40"
          style={{ width: 300, height: 600 }}
          aria-label="Ad placeholder"
        >
          <span className="text-xs text-muted-foreground/60">300 × 600 — Half Page</span>
        </div>
      )}
    </div>
  );
}