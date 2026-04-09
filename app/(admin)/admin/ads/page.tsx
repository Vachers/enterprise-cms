import type { Metadata } from "next";
import { db, adUnits } from "@/lib/db";
import { AdManager } from "@/components/admin/ads/ad-manager";

export const metadata: Metadata = { title: "Advertisements" };

export default async function AdsPage() {
  const ads = await db.select().from(adUnits);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Advertisement Manager</h2>
        <p className="text-muted-foreground">Manage ad units, track impressions and clicks</p>
      </div>
      <AdManager ads={ads} />
    </div>
  );
}
