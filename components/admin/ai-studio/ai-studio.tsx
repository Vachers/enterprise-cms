"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  Sparkles,
  Loader2,
  Copy,
  FileText,
  Tag,
  Send,
  BarChart3,
  Zap,
  DollarSign,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { formatRelativeTime, formatNumber } from "@/lib/utils";
import type { AiGeneration } from "@/lib/db/schema";

interface AiStudioProps {
  recentGenerations: AiGeneration[];
  stats: { totalTokens: number; totalCost: string };
}

export function AiStudio({ recentGenerations, stats }: AiStudioProps) {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [selectedTitle, setSelectedTitle] = useState(0);

  const form = useForm({
    defaultValues: {
      topic: "",
      tone: "professional",
      length: "medium",
      targetAudience: "",
      keywords: "",
    },
  });

  const handleGenerate = async (data: any) => {
    setIsGenerating(true);
    setResult(null);

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: data.topic,
          tone: data.tone,
          length: data.length,
          targetAudience: data.targetAudience || undefined,
          keywords: data.keywords ? data.keywords.split(",").map((k: string) => k.trim()) : [],
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Generation failed");
      }

      const { data: generated } = await res.json();
      setResult(generated);
      toast.success("Article generated successfully!");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to generate article");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveAsDraft = async () => {
    if (!result) return;

    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: result.titles[selectedTitle],
        slug: result.titles[selectedTitle].toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
        content: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: result.content }] }] },
        excerpt: result.excerpt,
        seoDescription: result.metaDescription,
        status: "draft",
      }),
    });

    if (res.ok) {
      const { data } = await res.json();
      toast.success("Saved as draft!");
      router.push(`/admin/posts/${data.id}`);
    } else {
      toast.error("Failed to save draft");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">AI Studio</h2>
        <p className="text-muted-foreground">Generate world-class content with Claude Sonnet</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="rounded-lg bg-primary/10 p-3">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatNumber(stats.totalTokens)}</p>
              <p className="text-xs text-muted-foreground">Tokens used today</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="rounded-lg bg-emerald-500/10 p-3">
              <DollarSign className="h-5 w-5 text-emerald-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">${stats.totalCost}</p>
              <p className="text-xs text-muted-foreground">Cost today</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="rounded-lg bg-purple-500/10 p-3">
              <BarChart3 className="h-5 w-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{recentGenerations.length}</p>
              <p className="text-xs text-muted-foreground">Generations today</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Generation form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Generate Article
            </CardTitle>
            <CardDescription>
              Powered by Claude Sonnet — the world's best AI writer
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-4">
              <div className="space-y-2">
                <Label>Topic / Title *</Label>
                <Input
                  {...form.register("topic", { required: true })}
                  placeholder="e.g., The Future of AI in Healthcare"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tone</Label>
                  <Select
                    onValueChange={(val) => form.setValue("tone", val)}
                    defaultValue="professional"
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="educational">Educational</SelectItem>
                      <SelectItem value="entertaining">Entertaining</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Length</Label>
                  <Select
                    onValueChange={(val) => form.setValue("length", val)}
                    defaultValue="medium"
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="short">Short (600-800 words)</SelectItem>
                      <SelectItem value="medium">Medium (1200-1500 words)</SelectItem>
                      <SelectItem value="long">Long (2000-2500 words)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Target Audience</Label>
                <Input
                  {...form.register("targetAudience")}
                  placeholder="e.g., Software developers, marketing professionals"
                />
              </div>

              <div className="space-y-2">
                <Label>Focus Keywords</Label>
                <Input
                  {...form.register("keywords")}
                  placeholder="keyword1, keyword2, keyword3"
                />
                <p className="text-[11px] text-muted-foreground">Comma-separated</p>
              </div>

              <Button type="submit" className="w-full" disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Article
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Result panel */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Generated Content</CardTitle>
          </CardHeader>
          <CardContent>
            {!result && !isGenerating && (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <Sparkles className="mb-4 h-12 w-12 opacity-20" />
                <p>Fill in the form and click Generate</p>
                <p className="text-sm">Your article will appear here</p>
              </div>
            )}

            {isGenerating && (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="relative">
                  <div className="h-16 w-16 rounded-full border-4 border-primary/20" />
                  <div className="absolute inset-0 h-16 w-16 animate-spin rounded-full border-4 border-transparent border-t-primary" />
                </div>
                <p className="mt-4 font-medium">Claude is writing...</p>
                <p className="text-sm text-muted-foreground">This may take 10-30 seconds</p>
              </div>
            )}

            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Title options */}
                <div>
                  <p className="mb-2 text-sm font-medium">Choose a title:</p>
                  <div className="space-y-2">
                    {result.titles?.map((title: string, i: number) => (
                      <div
                        key={i}
                        onClick={() => setSelectedTitle(i)}
                        className={`cursor-pointer rounded-lg border p-3 text-sm transition-all ${
                          selectedTitle === i
                            ? "border-primary bg-primary/5 font-medium"
                            : "hover:border-primary/50"
                        }`}
                      >
                        {i + 1}. {title}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Excerpt */}
                <div className="rounded-lg bg-muted p-3">
                  <p className="mb-1 text-xs font-medium text-muted-foreground">Excerpt</p>
                  <p className="text-sm">{result.excerpt}</p>
                </div>

                {/* Tags */}
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">Suggested Tags</p>
                  <div className="flex flex-wrap gap-1">
                    {result.tags?.map((tag: string) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button className="flex-1" onClick={handleSaveAsDraft}>
                    <FileText className="mr-2 h-4 w-4" />
                    Save as Draft
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      navigator.clipboard.writeText(result.content);
                      toast.success("Copied to clipboard");
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* History */}
      {recentGenerations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Generations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentGenerations.map((gen) => (
                <div
                  key={gen.id}
                  className="flex items-center justify-between rounded-lg border p-3 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Badge variant="outline" className="shrink-0">
                      {gen.type}
                    </Badge>
                    <p className="truncate text-muted-foreground">{gen.prompt.slice(0, 80)}...</p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 text-xs text-muted-foreground">
                    <span>{formatNumber(gen.tokensUsed)} tokens</span>
                    <span>${gen.cost}</span>
                    <span>{formatRelativeTime(gen.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
