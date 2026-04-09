"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import { cn } from "@/lib/utils";

interface AdUnitProps {
  slot: string;
  className?: string;
  adSenseSlot?: string;
}

export function AdUnit({ slot, className, adSenseSlot }: AdUnitProps) {
  const adRef = useRef<HTMLDivElement>(null);
  const publisherId = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;

  useEffect(() => {
    // Track impression
    fetch("/api/ads/impression", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slot }),
    }).catch(() => {});
  }, [slot]);

  if (!publisherId && !adSenseSlot) {
    // Placeholder when no ad configured
    return null;
  }

  return (
    <div
      ref={adRef}
      className={cn("overflow-hidden rounded-lg", className)}
      aria-label="Advertisement"
    >
      {publisherId && adSenseSlot ? (
        <>
          <ins
            className="adsbygoogle"
            style={{ display: "block" }}
            data-ad-client={publisherId}
            data-ad-slot={adSenseSlot}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
          <Script
            id={`adsense-init-${slot}`}
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: "(adsbygoogle = window.adsbygoogle || []).push({});",
            }}
          />
        </>
      ) : null}
    </div>
  );
}
