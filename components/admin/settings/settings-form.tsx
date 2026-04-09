"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { siteSettingsSchema, type SiteSettingsInput } from "@/lib/validations";
import type { SiteSettings, SeoSettings } from "@/lib/db/schema";

interface SettingsFormProps {
  siteSettings: SiteSettings | null;
  seoSettings: SeoSettings | null;
}

export function SettingsForm({ siteSettings, seoSettings }: SettingsFormProps) {
  const form = useForm<SiteSettingsInput>({
    resolver: zodResolver(siteSettingsSchema),
    defaultValues: {
      name: siteSettings?.name ?? "Enterprise CMS",
      tagline: siteSettings?.tagline ?? "",
      description: siteSettings?.description ?? "",
      logo: siteSettings?.logo ?? "",
      favicon: siteSettings?.favicon ?? "",
      email: siteSettings?.email ?? "",
      socialTwitter: siteSettings?.socialTwitter ?? "",
      socialFacebook: siteSettings?.socialFacebook ?? "",
      socialInstagram: siteSettings?.socialInstagram ?? "",
      socialLinkedin: siteSettings?.socialLinkedin ?? "",
      featCommentsEnabled: siteSettings?.featCommentsEnabled ?? true,
      featLikesEnabled: siteSettings?.featLikesEnabled ?? true,
      featBookmarksEnabled: siteSettings?.featBookmarksEnabled ?? true,
      featNewsletterEnabled: siteSettings?.featNewsletterEnabled ?? true,
      postsPerPage: siteSettings?.postsPerPage ?? 12,
    },
  });

  const onSubmit = async (data: SiteSettingsInput) => {
    const res = await fetch("/api/settings/site", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      toast.success("Settings saved!");
    } else {
      toast.error("Failed to save settings");
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="flex-wrap">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
          <TabsTrigger value="social">Social</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>

        {/* General */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Basic site information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Site Name</Label>
                  <Input {...form.register("name")} />
                </div>
                <div className="space-y-2">
                  <Label>Tagline</Label>
                  <Input {...form.register("tagline")} placeholder="Your site's tagline" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea {...form.register("description")} rows={3} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Logo URL</Label>
                  <Input {...form.register("logo")} placeholder="https://..." />
                </div>
                <div className="space-y-2">
                  <Label>Favicon URL</Label>
                  <Input {...form.register("favicon")} placeholder="https://..." />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Contact Email</Label>
                <Input {...form.register("email")} type="email" />
              </div>
              <div className="space-y-2">
                <Label>Posts Per Page</Label>
                <Input {...form.register("postsPerPage", { valueAsNumber: true })} type="number" min={1} max={100} className="w-24" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEO */}
        <TabsContent value="seo">
          <Card>
            <CardHeader>
              <CardTitle>SEO Settings</CardTitle>
              <CardDescription>Search engine optimization defaults</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Google Search Console Verification</Label>
                <Input placeholder="google-site-verification=..." />
              </div>
              <div className="space-y-2">
                <Label>Robots.txt</Label>
                <Textarea
                  defaultValue={seoSettings?.robotsTxt ?? "User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: /sitemap.xml"}
                  rows={8}
                  className="font-mono text-sm"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Social */}
        <TabsContent value="social">
          <Card>
            <CardHeader>
              <CardTitle>Social Media</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { field: "socialTwitter" as const, label: "Twitter/X URL" },
                { field: "socialFacebook" as const, label: "Facebook URL" },
                { field: "socialInstagram" as const, label: "Instagram URL" },
                { field: "socialLinkedin" as const, label: "LinkedIn URL" },
              ].map((social) => (
                <div key={social.field} className="space-y-2">
                  <Label>{social.label}</Label>
                  <Input {...form.register(social.field)} placeholder="https://..." />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Features */}
        <TabsContent value="features">
          <Card>
            <CardHeader>
              <CardTitle>Feature Flags</CardTitle>
              <CardDescription>Enable or disable site features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { field: "featCommentsEnabled" as const, label: "Comments", description: "Allow users to comment on posts" },
                { field: "featLikesEnabled" as const, label: "Likes", description: "Allow users to like posts" },
                { field: "featBookmarksEnabled" as const, label: "Bookmarks", description: "Allow users to bookmark posts" },
                { field: "featNewsletterEnabled" as const, label: "Newsletter", description: "Show newsletter signup form" },
              ].map((feature) => (
                <div key={feature.field} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{feature.label}</p>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                  <Switch
                    checked={form.watch(feature.field) ?? true}
                    onCheckedChange={(val) => form.setValue(feature.field, val)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations */}
        <TabsContent value="integrations">
          <Card>
            <CardHeader>
              <CardTitle>API Integrations</CardTitle>
              <CardDescription>Configure external services</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                API keys are managed through environment variables for security.
                Update them in your Vercel dashboard or <code className="text-xs bg-muted px-1 py-0.5 rounded">.env.local</code> file.
              </p>
              <div className="rounded-lg border bg-muted/30 p-4 space-y-3 text-sm font-mono">
                {[
                  "ANTHROPIC_API_KEY",
                  "CLOUDINARY_API_KEY",
                  "RESEND_API_KEY",
                  "UPSTASH_REDIS_REST_URL",
                  "ALGOLIA_API_KEY",
                ].map((key) => (
                  <div key={key} className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    <span className="text-muted-foreground">{key}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-6 flex justify-end">
        <Button type="submit">
          <Save className="mr-2 h-4 w-4" />
          Save Settings
        </Button>
      </div>
    </form>
  );
}
