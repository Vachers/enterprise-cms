"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Save,
  Send,
  Eye,
  Clock,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TiptapEditor } from "@/components/admin/posts/tiptap-editor";
import { SeoPanel } from "@/components/admin/posts/seo-panel";
import { createPostSchema, type CreatePostInput } from "@/lib/validations";
import { slugify, calculateSeoScore } from "@/lib/utils";
import type { Category, Tag } from "@/lib/db/schema";
import type { PostWithRelations } from "@/types";

interface PostEditorProps {
  mode: "create" | "edit";
  post?: PostWithRelations;
  categories: Category[];
  tags: Tag[];
}

export function PostEditor({ mode, post, categories, tags }: PostEditorProps) {
  const router = useRouter();
  const [showSeoPanel, setShowSeoPanel] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>(post?.tags?.map((t) => t?.id ?? "") ?? []);
  const [wordCount, setWordCount] = useState(0);
  const autosaveRef = useRef<NodeJS.Timeout>();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<CreatePostInput>({
    resolver: zodResolver(createPostSchema),
    defaultValues: {
      title: post?.title ?? "",
      slug: post?.slug ?? "",
      excerpt: post?.excerpt ?? "",
      status: post?.status ?? "draft",
      seoTitle: post?.seoTitle ?? "",
      seoDescription: post?.seoDescription ?? "",
      seoKeywords: post?.seoKeywords ?? [],
      categoryId: post?.categoryId ?? undefined,
      featured: post?.featured ?? false,
      content: post?.content ?? undefined,
    },
  });

  const watchedTitle = watch("title");
  const watchedSlug = watch("slug");
  const watchedSeoTitle = watch("seoTitle");
  const watchedSeoDesc = watch("seoDescription");
  const watchedCoverImage = watch("coverImage");
  const watchedKeywords = watch("seoKeywords");
  const watchedContent = watch("content");

  // Auto-generate slug from title
  useEffect(() => {
    if (mode === "create" && watchedTitle && !watchedSlug) {
      setValue("slug", slugify(watchedTitle));
    }
  }, [watchedTitle, mode, watchedSlug, setValue]);

  // Autosave every 30 seconds
  useEffect(() => {
    if (mode === "edit" && isDirty) {
      if (autosaveRef.current) clearTimeout(autosaveRef.current);
      autosaveRef.current = setTimeout(() => {
        handleSave("draft");
      }, 30000);
    }
    return () => {
      if (autosaveRef.current) clearTimeout(autosaveRef.current);
    };
  }, [isDirty, watchedTitle, watchedContent]);

  const handleSave = async (status: "draft" | "published" = "draft") => {
    const isPublish = status === "published";
    if (isPublish) setIsPublishing(true);
    else setIsSaving(true);

    try {
      const formData = {
        title: watchedTitle,
        slug: watchedSlug,
        content: watchedContent,
        excerpt: watch("excerpt"),
        coverImage: watchedCoverImage,
        status,
        seoTitle: watchedSeoTitle,
        seoDescription: watchedSeoDesc,
        seoKeywords: watchedKeywords,
        categoryId: watch("categoryId"),
        featured: watch("featured"),
        tagIds: selectedTags,
      };

      const url = mode === "edit" && post ? `/api/posts/${post.id}` : "/api/posts";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Failed to save");

      const { data } = await res.json();
      setLastSaved(new Date());

      if (isPublish) {
        toast.success("Post published!");
        router.push("/admin/posts");
      } else {
        toast.success("Draft saved");
        if (mode === "create") {
          router.push(`/admin/posts/${data.id}`);
        }
      }
    } catch {
      toast.error("Failed to save post");
    } finally {
      setIsSaving(false);
      setIsPublishing(false);
    }
  };

  const seoScore = calculateSeoScore({
    title: watchedSeoTitle || watchedTitle,
    description: watchedSeoDesc,
    content: JSON.stringify(watchedContent ?? ""),
    keywords: watchedKeywords,
    coverImage: watchedCoverImage,
  });

  const handleAiAssist = async (action: string) => {
    const content = JSON.stringify(watchedContent ?? "");
    if (!content && action !== "generate") {
      toast.error("Add some content first");
      return;
    }

    const toastId = toast.loading("AI is thinking...");
    try {
      const res = await fetch("/api/ai/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, title: watchedTitle, content }),
      });
      const { data } = await res.json();

      if (action === "excerpt") setValue("excerpt", data);
      else if (action === "seo") {
        setValue("seoTitle", data.seoTitle);
        setValue("seoDescription", data.seoDescription);
        setValue("seoKeywords", data.keywords);
      }

      toast.success("AI assist complete!", { id: toastId });
    } catch {
      toast.error("AI assist failed", { id: toastId });
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col">
      {/* Toolbar */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold">
            {mode === "create" ? "New Post" : "Edit Post"}
          </h2>
          {lastSaved && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              Saved {lastSaved.toLocaleTimeString()}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAiAssist("excerpt")}
          >
            <Sparkles className="mr-2 h-4 w-4" />
            AI Assist
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSave("draft")}
            disabled={isSaving}
          >
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? "Saving..." : "Save Draft"}
          </Button>
          <Button
            size="sm"
            onClick={() => handleSave("published")}
            disabled={isPublishing}
          >
            <Send className="mr-2 h-4 w-4" />
            {isPublishing ? "Publishing..." : "Publish"}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSeoPanel(!showSeoPanel)}
            title="Toggle SEO panel"
          >
            {showSeoPanel ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 gap-6">
        {/* Main editor */}
        <div className="flex-1 space-y-4 min-w-0">
          {/* Title */}
          <div>
            <Input
              {...register("title")}
              placeholder="Post title..."
              className="border-0 bg-transparent px-0 text-3xl font-bold placeholder:text-muted-foreground/50 focus-visible:ring-0"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Slug */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>URL: /</span>
            <Input
              {...register("slug")}
              className="h-7 w-72 text-sm"
              placeholder="post-slug"
            />
          </div>

          {/* Rich Text Editor */}
          <TiptapEditor
            content={post?.content as any}
            onChange={(content, text) => {
              setValue("content", content as any);
              setWordCount(text.split(/\s+/).filter(Boolean).length);
            }}
          />

          {/* Word count */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>{wordCount} words</span>
            <span>~{Math.max(1, Math.ceil(wordCount / 200))} min read</span>
          </div>

          {/* Excerpt */}
          <div className="rounded-lg border p-4">
            <div className="mb-2 flex items-center justify-between">
              <Label className="text-sm font-medium">Excerpt</Label>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => handleAiAssist("excerpt")}
              >
                <Sparkles className="mr-1 h-3 w-3" />
                Generate
              </Button>
            </div>
            <Textarea
              {...register("excerpt")}
              placeholder="Brief description of your post..."
              rows={3}
              className="resize-none"
            />
          </div>
        </div>

        {/* Right sidebar */}
        <AnimatePresence>
          {showSeoPanel && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-80 shrink-0 overflow-hidden"
            >
              <SeoPanel
                register={register}
                setValue={setValue}
                watch={watch}
                errors={errors}
                score={seoScore}
                categories={categories}
                tags={tags}
                selectedTags={selectedTags}
                onTagsChange={setSelectedTags}
                onAiSeo={() => handleAiAssist("seo")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
