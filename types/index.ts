import type { User, Post, Category, Tag, Comment, Media, AdUnit } from "@/lib/db/schema";

// Extended types with relations
export type PostWithRelations = Post & {
  author: Pick<User, "id" | "name" | "image" | "username"> | null;
  category: Pick<Category, "id" | "name" | "slug"> | null;
  tags: Tag[];
};

export type CommentWithAuthor = Comment & {
  author: Pick<User, "id" | "name" | "image" | "username"> | null;
  replies?: CommentWithAuthor[];
};

export type CategoryWithChildren = Category & {
  children?: CategoryWithChildren[];
};

// API response types
export type ApiResponse<T> = {
  data?: T;
  error?: string;
  message?: string;
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
};

// Auth types
export type UserRole = "admin" | "editor" | "author" | "subscriber";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: UserRole;
  username?: string | null;
  onboardingCompleted: boolean;
  isBlocked: boolean;
};

// Dashboard types
export type DashboardStats = {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  totalUsers: number;
  totalViews: number;
  viewsToday: number;
  totalComments: number;
  pendingComments: number;
};

// Tiptap editor content type
export type EditorContent = {
  type: string;
  content?: EditorContent[];
  text?: string;
  attrs?: Record<string, any>;
  marks?: Array<{ type: string; attrs?: Record<string, any> }>;
};

// SEO score type
export type SeoScore = {
  score: number;
  checks: SeoCheck[];
};

export type SeoCheck = {
  id: string;
  label: string;
  passed: boolean;
  suggestion?: string;
};

// AI generation input types
export type GenerateArticleInput = {
  topic: string;
  tone: "professional" | "casual" | "educational" | "entertaining";
  length: "short" | "medium" | "long";
  targetAudience?: string;
  keywords?: string[];
  categoryId?: string;
};

export type GenerateArticleOutput = {
  titles: string[];
  content: string;
  excerpt: string;
  metaDescription: string;
  tags: string[];
  coverImagePrompt: string;
};

// Search types
export type SearchResult = {
  objectID: string;
  title: string;
  excerpt?: string;
  slug: string;
  coverImage?: string;
  category?: { name: string; slug: string };
  publishedAt?: string;
  _highlightResult?: {
    title?: { value: string };
    excerpt?: { value: string };
  };
};

// Analytics types
export type AnalyticsData = {
  pageViews: number;
  uniqueVisitors: number;
  bounceRate: number;
  avgSessionDuration: number;
  topPosts: Array<{ title: string; slug: string; views: number }>;
  trafficSources: Array<{ source: string; count: number; percentage: number }>;
  deviceBreakdown: Array<{ device: string; count: number; percentage: number }>;
  viewsOverTime: Array<{ date: string; views: number }>;
};

// Ad types
export type AdPosition =
  | "header-banner"
  | "sidebar-top"
  | "sidebar-bottom"
  | "in-article-1"
  | "in-article-2"
  | "footer";

export type NotificationType =
  | "new_comment"
  | "comment_reply"
  | "post_published"
  | "ai_complete"
  | "new_follower"
  | "system";
