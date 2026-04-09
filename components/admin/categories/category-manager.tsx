"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown, Plus, Edit, Trash2, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { slugify } from "@/lib/utils";
import type { CategoryWithChildren } from "@/types";

export function CategoryManager({ categories }: { categories: CategoryWithChildren[] }) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<CategoryWithChildren | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", description: "" });
  const [localCategories, setLocalCategories] = useState(categories);

  const toggleExpand = (id: string) => {
    const next = new Set(expanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpanded(next);
  };

  const openCreate = () => {
    setEditCategory(null);
    setForm({ name: "", slug: "", description: "" });
    setDialogOpen(true);
  };

  const openEdit = (cat: CategoryWithChildren) => {
    setEditCategory(cat);
    setForm({ name: cat.name, slug: cat.slug, description: cat.description ?? "" });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const url = editCategory ? `/api/categories/${editCategory.id}` : "/api/categories";
    const method = editCategory ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      toast.success(editCategory ? "Category updated!" : "Category created!");
      setDialogOpen(false);
      // Refresh
      const categoriesRes = await fetch("/api/categories?tree=true");
      const { data } = await categoriesRes.json();
      setLocalCategories(data);
    } else {
      toast.error("Failed to save category");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? All posts in this category will be uncategorized.`)) return;

    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Category deleted");
      setLocalCategories((prev) => prev.filter((c) => c.id !== id));
    } else {
      toast.error("Failed to delete category");
    }
  };

  const CategoryRow = ({ cat, depth = 0 }: { cat: CategoryWithChildren; depth?: number }) => {
    const hasChildren = cat.children && cat.children.length > 0;
    const isExpanded = expanded.has(cat.id);

    return (
      <div>
        <div
          className="flex items-center gap-2 rounded-lg p-2 hover:bg-muted/50 transition-colors"
          style={{ paddingLeft: `${depth * 24 + 8}px` }}
        >
          <button
            onClick={() => toggleExpand(cat.id)}
            className={`h-5 w-5 text-muted-foreground transition-transform ${!hasChildren ? "invisible" : ""}`}
          >
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>

          <FolderOpen className="h-4 w-4 shrink-0 text-muted-foreground" />

          <div className="flex-1 min-w-0">
            <span className="font-medium">{cat.name}</span>
            <span className="ml-2 text-xs text-muted-foreground">/{cat.slug}</span>
          </div>

          <Badge variant="outline" className="text-xs">{cat.postCount} posts</Badge>

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(cat)}>
              <Edit className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive hover:text-destructive"
              onClick={() => handleDelete(cat.id, cat.name)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div>
            {cat.children!.map((child) => (
              <CategoryRow key={child.id} cat={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">All Categories</CardTitle>
          <Button size="sm" onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add Category
          </Button>
        </CardHeader>
        <CardContent>
          {localCategories.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No categories yet.{" "}
              <button onClick={openCreate} className="text-primary hover:underline">
                Create your first category
              </button>
            </div>
          ) : (
            <div className="space-y-1">
              {localCategories.map((cat) => (
                <CategoryRow key={cat.id} cat={cat} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editCategory ? "Edit Category" : "New Category"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={(e) => {
                  setForm((f) => ({
                    ...f,
                    name: e.target.value,
                    slug: editCategory ? f.slug : slugify(e.target.value),
                  }));
                }}
                placeholder="Category name"
              />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="category-slug"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Optional description..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editCategory ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
