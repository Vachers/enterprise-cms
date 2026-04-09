import type { Metadata } from "next";
import { db, siteSettings, seoSettings } from "@/lib/db";
import { SettingsForm } from "@/components/admin/settings/settings-form";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [site, seo] = await Promise.all([
    db.select().from(siteSettings).limit(1),
    db.select().from(seoSettings).limit(1),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">Manage your site configuration and preferences</p>
      </div>
      <SettingsForm
        siteSettings={site[0] ?? null}
        seoSettings={seo[0] ?? null}
      />
    </div>
  );
}
