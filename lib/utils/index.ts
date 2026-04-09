import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

export function calculateReadingTime(content: string): number {
  const wordsPerMinute = 200;
  const wordCount = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}

export function formatDate(date: Date | string | null, options?: Intl.DateTimeFormatOptions): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    ...options,
  });
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffSecs < 60) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffWeeks < 4) return `${diffWeeks}w ago`;
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  return `${diffYears}y ago`;
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length).trimEnd() + "…";
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}

export function generateExcerptFromContent(content: any, maxLength = 160): string {
  if (!content) return "";

  function extractText(node: any): string {
    if (typeof node === "string") return node;
    if (node.text) return node.text;
    if (node.content) return node.content.map(extractText).join(" ");
    return "";
  }

  const text = extractText(content).trim();
  return truncate(text, maxLength);
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function bytesToSize(bytes: number): string {
  const sizes = ["Bytes", "KB", "MB", "GB"];
  if (bytes === 0) return "0 Bytes";
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(2))} ${sizes[i]}`;
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function getBaseUrl(): string {
  if (typeof window !== "undefined") return "";
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function generateOgImageUrl(title: string, description?: string): string {
  const baseUrl = getBaseUrl();
  const params = new URLSearchParams({ title });
  if (description) params.set("description", description);
  return `${baseUrl}/api/og?${params.toString()}`;
}

export function calculateSeoScore(data: {
  title?: string | null;
  description?: string | null;
  content?: string;
  keywords?: string[];
  slug?: string;
  coverImage?: string | null;
}) {
  const checks: Array<{ id: string; label: string; passed: boolean; suggestion?: string }> = [];
  let score = 0;

  // Title checks
  if (data.title) {
    const titleLen = data.title.length;
    if (titleLen >= 30 && titleLen <= 60) {
      checks.push({ id: "title-length", label: "Title length is optimal (30-60 chars)", passed: true });
      score += 20;
    } else {
      checks.push({
        id: "title-length",
        label: "Title length",
        passed: false,
        suggestion: `Title is ${titleLen} chars. Aim for 30-60 characters.`,
      });
    }
  } else {
    checks.push({ id: "title-length", label: "SEO title is set", passed: false, suggestion: "Add an SEO title" });
  }

  // Description checks
  if (data.description) {
    const descLen = data.description.length;
    if (descLen >= 120 && descLen <= 160) {
      checks.push({ id: "desc-length", label: "Meta description length is optimal", passed: true });
      score += 20;
    } else {
      checks.push({
        id: "desc-length",
        label: "Meta description length",
        passed: false,
        suggestion: `Description is ${descLen} chars. Aim for 120-160 characters.`,
      });
    }
  } else {
    checks.push({
      id: "desc-length",
      label: "Meta description is set",
      passed: false,
      suggestion: "Add a meta description",
    });
  }

  // Cover image
  if (data.coverImage) {
    checks.push({ id: "cover-image", label: "Cover image is set", passed: true });
    score += 15;
  } else {
    checks.push({ id: "cover-image", label: "Cover image", passed: false, suggestion: "Add a cover image" });
  }

  // Keywords
  if (data.keywords && data.keywords.length >= 3) {
    checks.push({ id: "keywords", label: "Focus keywords are defined", passed: true });
    score += 15;
  } else {
    checks.push({ id: "keywords", label: "Focus keywords", passed: false, suggestion: "Add at least 3 keywords" });
  }

  // Content length
  if (data.content && data.content.length >= 300) {
    checks.push({ id: "content-length", label: "Content has sufficient length", passed: true });
    score += 30;
  } else {
    checks.push({
      id: "content-length",
      label: "Content length",
      passed: false,
      suggestion: "Add more content (300+ words recommended)",
    });
  }

  return { score, checks };
}
