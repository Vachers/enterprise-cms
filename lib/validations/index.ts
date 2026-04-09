import { z } from "zod";

// Post validation
export const createPostSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  slug: z.string().min(3).max(200).regex(/^[a-z0-9-]+$/, "Slug must be lowercase with hyphens only"),
  content: z.any().optional(),
  excerpt: z.string().max(500).optional(),
  coverImage: z.string().url().optional().or(z.literal("")),
  coverImageAlt: z.string().max(200).optional(),
  status: z.enum(["draft", "published", "scheduled", "archived"]).default("draft"),
  seoTitle: z.string().max(60).optional(),
  seoDescription: z.string().max(160).optional(),
  seoKeywords: z.array(z.string()).optional(),
  ogImage: z.string().url().optional().or(z.literal("")),
  categoryId: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  publishedAt: z.string().datetime().optional(),
  scheduledAt: z.string().datetime().optional(),
});

export const updatePostSchema = createPostSchema.partial();

// Category validation
export const createCategorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/, "Slug must be lowercase with hyphens only"),
  description: z.string().max(500).optional(),
  image: z.string().url().optional().or(z.literal("")),
  parentId: z.string().optional(),
  seoTitle: z.string().max(60).optional(),
  seoDescription: z.string().max(160).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

// Tag validation
export const createTagSchema = z.object({
  name: z.string().min(1, "Name is required").max(50),
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/, "Slug must be lowercase with hyphens only"),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color").optional(),
  description: z.string().max(200).optional(),
});

export const updateTagSchema = createTagSchema.partial();

// User validation
export const updateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_-]+$/).optional(),
  bio: z.string().max(500).optional(),
  role: z.enum(["admin", "editor", "author", "subscriber"]).optional(),
  isBlocked: z.boolean().optional(),
});

export const onboardingSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain letters, numbers, hyphens and underscores"),
  bio: z.string().max(500).optional(),
});

// Comment validation
export const createCommentSchema = z.object({
  content: z.string().min(1, "Comment cannot be empty").max(2000),
  postId: z.string(),
  parentId: z.string().optional(),
});

// Ad unit validation
export const createAdUnitSchema = z.object({
  name: z.string().min(2).max(100),
  slot: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
  type: z.enum(["banner", "sidebar", "inline", "sticky"]),
  code: z.string().optional(),
  adSenseSlot: z.string().optional(),
  isActive: z.boolean().default(true),
  position: z.string().optional(),
  pages: z.array(z.string()).optional(),
});

// AI generation validation
export const generateArticleSchema = z.object({
  topic: z.string().min(5, "Topic must be at least 5 characters").max(200),
  tone: z.enum(["professional", "casual", "educational", "entertaining"]),
  length: z.enum(["short", "medium", "long"]),
  targetAudience: z.string().max(200).optional(),
  keywords: z.array(z.string().max(50)).max(10).optional(),
  categoryId: z.string().optional(),
});

export const improveTextSchema = z.object({
  text: z.string().min(10).max(5000),
  instruction: z.enum(["improve", "summarize", "expand", "simplify", "professional", "casual"]),
});

export const translateContentSchema = z.object({
  content: z.string().min(1).max(10000),
  targetLang: z.string().min(2).max(10),
});

// Upload validation
export const uploadSchema = z.object({
  type: z.enum(["image", "video", "document", "audio"]).default("image"),
  alt: z.string().max(200).optional(),
});

// Newsletter subscription
export const newsletterSchema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().max(100).optional(),
});

// Settings validation
export const siteSettingsSchema = z.object({
  name: z.string().min(2).max(100),
  tagline: z.string().max(200).optional(),
  description: z.string().max(500).optional(),
  logo: z.string().url().optional().or(z.literal("")),
  favicon: z.string().url().optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  socialTwitter: z.string().url().optional().or(z.literal("")),
  socialFacebook: z.string().url().optional().or(z.literal("")),
  socialInstagram: z.string().url().optional().or(z.literal("")),
  socialLinkedin: z.string().url().optional().or(z.literal("")),
  socialYoutube: z.string().url().optional().or(z.literal("")),
  themeDefault: z.enum(["light", "dark", "system"]).default("system"),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  featCommentsEnabled: z.boolean().optional(),
  featLikesEnabled: z.boolean().optional(),
  featBookmarksEnabled: z.boolean().optional(),
  featNewsletterEnabled: z.boolean().optional(),
  featSearchEnabled: z.boolean().optional(),
  postsPerPage: z.number().int().min(1).max(100).optional(),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type CreateTagInput = z.infer<typeof createTagSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type GenerateArticleInput = z.infer<typeof generateArticleSchema>;
export type ImproveTextInput = z.infer<typeof improveTextSchema>;
export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
