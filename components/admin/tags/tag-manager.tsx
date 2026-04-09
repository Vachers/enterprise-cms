"use client";

import { useState } from "react";
import { Plus, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { slugify } from "@/lib/utils";
import type { Tag } from "@/lib/db/schema";

export function TagManager({ tags: initialTags }: { tags: Tag[] }) {
  const [tags, setTags] = useState(initialTags);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTag, setEditTag] = useState<Tag | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", color: "#6366f1" });

  const openCreate = () => {
    setEditTag(null);
    setForm({ name: "", slug: "", color: "#6366f1" });
    setDialogOpen(true);
  };

  const openEdit = (tag: Tag) => {
    setEditTag(tag);
    setForm({ name: tag.name, slug: tag.slug, color: tag.color });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const url = editTag ? `/api/tags/${editTag.id}` : "/api/tags";
    const method = editTag ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      const { data } = await res.json();
      if (editTag) {
        setTags((prev) => prev.map((t) => (t.id === editTag.id ? data : t)));
      } else {
        setTags((prev) => [...prev, data]);
      }
      toast.success(editTag ? "Tag updated!" : "Tag created!");
      setDialogOpen(false);
    } else {
      toast.error("Failed to save tag");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this tag?")) return;
    const res = await fetch(`/api/tags/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTags((prev) => prev.filter((t) => t.id !== id));
      toast.success("Tag deleted");
    }
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">All Tags ({tags.length})</CardTitle>
          <Button size="sm" onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            New Tag
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {tags.map((tag) => (
              <div key={tag.id} className="group flex items-center gap-1.5 rounded-full border px-3 py-1.5">
                <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tag.color }} />
                <span className="text-sm font-medium">{tag.name}</span>
                <span className="text-xs text-muted-foreground">({tag.postCount})</span>
                <div className="ml-1 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button onClick={() => openEdit(tag)} className="text-muted-foreground hover:text-foreground">
                    <Edit className="h-3 w-3" />
                  </button>
                  <button onClick={() => handleDelete(tag.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
            {tags.length === 0 && (
              <p className="text-sm text-muted-foreground">No tags yet. Create your first tag.</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editTag ? "Edit Tag" : "New Tag"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    name: e.target.value,
                    slug: editTag ? f.slug : slugify(e.target.value),
                  }))
                }
                placeholder="Tag name"
              />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.color}
                  onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                  className="h-10 w-16 cursor-pointer rounded border"
                />
                <Input
                  value={form.color}
                  onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                  className="font-mono"
                  placeholder="#6366f1"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editTag ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
