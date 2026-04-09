"use client";

import { Sparkles, CheckCircle2, XCircle, AlertCircle, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { Category, Tag } from "@/lib/db/schema";
import type { SeoScore } from "@/types";

interface SeoPanelProps {
  register: any;
  setValue: any;
  watch: any;
  errors: any;
  score: SeoScore;
  categories: Category[];
  tags: Tag[];
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
  onAiSeo: () => void;
}

export function SeoPanel({
  register,
  setValue,
  watch,
  errors,
  score,
  categories,
  tags,
  selectedTags,
  onTagsChange,
  onAiSeo,
}: SeoPanelProps) {
  const watchedSeoTitle = watch("seoTitle") ?? "";
  const watchedSeoDesc = watch("seoDescription") ?? "";

  const scoreColor =
    score.score >= 80 ? "text-emerald-500" : score.score >= 50 ? "text-yellow-500" : "text-red-500";
  const scoreBarColor =
    score.score >= 80 ? "bg-emerald-500" : score.score >= 50 ? "bg-yellow-500" : "bg-red-500";

  const toggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      onTagsChange(selectedTags.filter((id) => id !== tagId));
    } else {
      onTagsChange([...selectedTags, tagId]);
    }
  };

  return (
    <ScrollArea className="h-[calc(100vh-12rem)] rounded-lg border">
      <div className="space-y-6 p-4">
        {/* SEO Score */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold">SEO Score</h3>
            <span className={cn("text-2xl font-bold", scoreColor)}>{score.score}</span>
          </div>
          <div className="overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-2 rounded-full transition-all duration-500", scoreBarColor)}
              style={{ width: `${score.score}%` }}
            />
          </div>
          <div className="mt-3 space-y-2">
            {score.checks.map((check) => (
              <div key={check.id} className="flex items-start gap-2">
                {check.passed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-medium">{check.label}</p>
                  {!check.passed && check.suggestion && (
                    <p className="text-[11px] text-muted-foreground">{check.suggestion}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* SEO Title */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>SEO Title</Label>
            <span
              className={cn(
                "text-xs",
                watchedSeoTitle.length > 60 ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {watchedSeoTitle.length}/60
            </span>
          </div>
          <Input {...register("seoTitle")} placeholder="SEO optimized title..." />
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onAiSeo}>
              <Sparkles className="mr-1 h-3 w-3" />
              Auto-generate SEO
            </Button>
          </div>
        </div>

        {/* Meta Description */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Meta Description</Label>
            <span
              className={cn(
                "text-xs",
                watchedSeoDesc.length > 160 ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {watchedSeoDesc.length}/160
            </span>
          </div>
          <Textarea
            {...register("seoDescription")}
            placeholder="Compelling meta description..."
            rows={3}
            className="resize-none text-sm"
          />
          {/* Preview */}
          {(watchedSeoTitle || watchedSeoDesc) && (
            <div className="rounded-md bg-muted p-3 text-xs">
              <p className="text-blue-500 truncate font-medium">{watchedSeoTitle || "Page Title"}</p>
              <p className="text-green-600 dark:text-green-400 text-[11px]">
                {typeof window !== "undefined" ? window.location.host : "yoursite.com"}
              </p>
              <p className="text-muted-foreground line-clamp-2 mt-0.5">{watchedSeoDesc || "Page description..."}</p>
            </div>
          )}
        </div>

        <Separator />

        {/* Cover Image */}
        <div className="space-y-2">
          <Label>Cover Image URL</Label>
          <Input {...register("coverImage")} placeholder="https://..." />
        </div>

        <Separator />

        {/* Category */}
        <div className="space-y-2">
          <Label>Category</Label>
          <Select
            onValueChange={(val) => setValue("categoryId", val)}
            defaultValue={watch("categoryId")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select category..." />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <Label>Tags</Label>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Badge
                key={tag.id}
                variant={selectedTags.includes(tag.id) ? "default" : "outline"}
                className="cursor-pointer transition-all hover:scale-105"
                onClick={() => toggleTag(tag.id)}
                style={
                  selectedTags.includes(tag.id)
                    ? { backgroundColor: tag.color, borderColor: tag.color }
                    : {}
                }
              >
                {tag.name}
              </Badge>
            ))}
          </div>
        </div>

        <Separator />

        {/* Options */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="featured">Featured Post</Label>
            <Switch
              id="featured"
              checked={watch("featured") ?? false}
              onCheckedChange={(val) => setValue("featured", val)}
            />
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}
