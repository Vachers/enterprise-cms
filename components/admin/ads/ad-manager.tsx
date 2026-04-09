"use client";

import { useState } from "react";
import { Plus, Edit, ToggleLeft, ToggleRight, MousePointer, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { formatNumber } from "@/lib/utils";
import type { AdUnit } from "@/lib/db/schema";

export function AdManager({ ads: initialAds }: { ads: AdUnit[] }) {
  const [ads, setAds] = useState(initialAds);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editAd, setEditAd] = useState<AdUnit | null>(null);
  const [form, setForm] = useState({
    name: "",
    slot: "",
    type: "banner" as "banner" | "sidebar" | "inline" | "sticky",
    code: "",
    adSenseSlot: "",
    isActive: true,
  });

  const openCreate = () => {
    setEditAd(null);
    setForm({ name: "", slot: "", type: "banner", code: "", adSenseSlot: "", isActive: true });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const url = editAd ? `/api/ads/${editAd.id}` : "/api/ads";
    const method = editAd ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      const { data } = await res.json();
      if (editAd) setAds((prev) => prev.map((a) => (a.id === editAd.id ? data : a)));
      else setAds((prev) => [...prev, data]);
      toast.success("Ad unit saved!");
      setDialogOpen(false);
    } else {
      toast.error("Failed to save ad unit");
    }
  };

  const toggleActive = async (ad: AdUnit) => {
    const res = await fetch(`/api/ads/${ad.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !ad.isActive }),
    });
    if (res.ok) {
      setAds((prev) => prev.map((a) => (a.id === ad.id ? { ...a, isActive: !a.isActive } : a)));
    }
  };

  const totalImpressions = ads.reduce((sum, a) => sum + a.impressions, 0);
  const totalClicks = ads.reduce((sum, a) => sum + a.clicks, 0);
  const avgCtr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : "0";

  return (
    <>
      {/* Revenue stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <Eye className="h-8 w-8 text-blue-500 shrink-0" />
            <div>
              <p className="text-2xl font-bold">{formatNumber(totalImpressions)}</p>
              <p className="text-xs text-muted-foreground">Total Impressions</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <MousePointer className="h-8 w-8 text-green-500 shrink-0" />
            <div>
              <p className="text-2xl font-bold">{formatNumber(totalClicks)}</p>
              <p className="text-xs text-muted-foreground">Total Clicks</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="h-8 w-8 shrink-0 text-center text-lg font-bold text-purple-500">%</div>
            <div>
              <p className="text-2xl font-bold">{avgCtr}%</p>
              <p className="text-xs text-muted-foreground">Average CTR</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ad units list */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Ad Units</CardTitle>
          <Button size="sm" onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            New Ad Unit
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {ads.map((ad) => {
              const ctr = ad.impressions > 0
                ? ((ad.clicks / ad.impressions) * 100).toFixed(2)
                : "0";

              return (
                <div
                  key={ad.id}
                  className="flex items-center justify-between gap-4 rounded-lg border p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{ad.name}</p>
                      <Badge variant="outline" className="text-xs">{ad.type}</Badge>
                      <Badge variant="outline" className="font-mono text-xs">{ad.slot}</Badge>
                    </div>
                    <div className="mt-1 flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{formatNumber(ad.impressions)} impressions</span>
                      <span>{formatNumber(ad.clicks)} clicks</span>
                      <span>{ctr}% CTR</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Switch
                      checked={ad.isActive}
                      onCheckedChange={() => toggleActive(ad)}
                    />
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                      setEditAd(ad);
                      setForm({ name: ad.name, slot: ad.slot, type: ad.type, code: ad.code ?? "", adSenseSlot: ad.adSenseSlot ?? "", isActive: ad.isActive });
                      setDialogOpen(true);
                    }}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editAd ? "Edit Ad Unit" : "New Ad Unit"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Header Banner" />
              </div>
              <div className="space-y-2">
                <Label>Slot ID</Label>
                <Input value={form.slot} onChange={(e) => setForm((f) => ({ ...f, slot: e.target.value }))} placeholder="header-banner" className="font-mono" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(val: any) => setForm((f) => ({ ...f, type: val }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="banner">Banner</SelectItem>
                  <SelectItem value="sidebar">Sidebar</SelectItem>
                  <SelectItem value="inline">Inline</SelectItem>
                  <SelectItem value="sticky">Sticky</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Google AdSense Slot ID</Label>
              <Input value={form.adSenseSlot} onChange={(e) => setForm((f) => ({ ...f, adSenseSlot: e.target.value }))} placeholder="1234567890" />
            </div>
            <div className="space-y-2">
              <Label>Custom HTML/JS Code</Label>
              <Textarea
                value={form.code}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                placeholder="<div>Custom ad code...</div>"
                rows={4}
                className="font-mono text-xs"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Active</Label>
              <Switch checked={form.isActive} onCheckedChange={(val) => setForm((f) => ({ ...f, isActive: val }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editAd ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
