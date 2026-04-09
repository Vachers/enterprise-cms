import {
  pgTable,
  text,
  integer,
  timestamp,
  boolean,
  jsonb,
  primaryKey,
  index,
  uniqueIndex,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

// ============================================================
// ENUMS
// ============================================================

export const userRoleEnum = pgEnum("user_role", ["admin", "editor", "author", "subscriber"]);
export const postStatusEnum = pgEnum("post_status", [
  "draft",
  "published",
  "scheduled",
  "archived",
]);
export const commentStatusEnum = pgEnum("comment_status", ["pending", "approved", "spam"]);
export const adTypeEnum = pgEnum("ad_type", ["banner", "sidebar", "inline", "sticky"]);
export const mediaTypeEnum = pgEnum("media_type", ["image", "video", "document", "audio"]);
export const aiGenerationTypeEnum = pgEnum("ai_generation_type", [
  "article",
  "excerpt",
  "improve",
  "seo",
  "tags",
  "translate",
  "batch",
]);

// ============================================================
// USERS
// ============================================================

export const users = pgTable(
  "users",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    name: text("name"),
    email: text("email").notNull().unique(),
    emailVerified: timestamp("email_verified", { mode: "date" }),
    image: text("image"),
    username: text("username").unique(),
    bio: text("bio"),
    role: userRoleEnum("role").default("subscriber").notNull(),
    provider: text("provider"),
    isBlocked: boolean("is_blocked").default(false).notNull(),
    onboardingCompleted: boolean("onboarding_completed").default(false).notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    emailIdx: uniqueIndex("users_email_idx").on(table.email),
    usernameIdx: uniqueIndex("users_username_idx").on(table.username),
    roleIdx: index("users_role_idx").on(table.role),
  })
);

// ============================================================
// NEXTAUTH TABLES
// ============================================================

export const accounts = pgTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.provider, table.providerAccountId] }),
    userIdIdx: index("accounts_user_id_idx").on(table.userId),
  })
);

export const sessions = pgTable(
  "sessions",
  {
    sessionToken: text("session_token").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (table) => ({
    userIdIdx: index("sessions_user_id_idx").on(table.userId),
  })
);

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.identifier, table.token] }),
  })
);

// ============================================================
// CATEGORIES
// ============================================================

export const categories = pgTable(
  "categories",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    image: text("image"),
    parentId: text("parent_id"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    postCount: integer("post_count").default(0).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("categories_slug_idx").on(table.slug),
    parentIdIdx: index("categories_parent_id_idx").on(table.parentId),
  })
);

// ============================================================
// TAGS
// ============================================================

export const tags = pgTable(
  "tags",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    color: text("color").default("#6366f1").notNull(),
    description: text("description"),
    postCount: integer("post_count").default(0).notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("tags_slug_idx").on(table.slug),
  })
);

// ============================================================
// POSTS
// ============================================================

export const posts = pgTable(
  "posts",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    content: jsonb("content"),
    excerpt: text("excerpt"),
    coverImage: text("cover_image"),
    coverImageAlt: text("cover_image_alt"),
    status: postStatusEnum("status").default("draft").notNull(),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    seoKeywords: text("seo_keywords").array(),
    ogImage: text("og_image"),
    readingTime: integer("reading_time").default(0).notNull(),
    viewCount: integer("view_count").default(0).notNull(),
    likeCount: integer("like_count").default(0).notNull(),
    commentCount: integer("comment_count").default(0).notNull(),
    bookmarkCount: integer("bookmark_count").default(0).notNull(),
    featured: boolean("featured").default(false).notNull(),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    categoryId: text("category_id").references(() => categories.id, { onDelete: "set null" }),
    publishedAt: timestamp("published_at", { mode: "date" }),
    scheduledAt: timestamp("scheduled_at", { mode: "date" }),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("posts_slug_idx").on(table.slug),
    statusIdx: index("posts_status_idx").on(table.status),
    authorIdIdx: index("posts_author_id_idx").on(table.authorId),
    categoryIdIdx: index("posts_category_id_idx").on(table.categoryId),
    publishedAtIdx: index("posts_published_at_idx").on(table.publishedAt),
    featuredIdx: index("posts_featured_idx").on(table.featured),
  })
);

// ============================================================
// POST REVISIONS
// ============================================================

export const postRevisions = pgTable(
  "post_revisions",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    postId: text("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    content: jsonb("content"),
    title: text("title"),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    postIdIdx: index("post_revisions_post_id_idx").on(table.postId),
  })
);

// ============================================================
// POST TAGS (Junction)
// ============================================================

export const postTags = pgTable(
  "post_tags",
  {
    postId: text("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    tagId: text("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.postId, table.tagId] }),
    postIdIdx: index("post_tags_post_id_idx").on(table.postId),
    tagIdIdx: index("post_tags_tag_id_idx").on(table.tagId),
  })
);

// ============================================================
// COMMENTS
// ============================================================

export const comments = pgTable(
  "comments",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    content: text("content").notNull(),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    postId: text("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    parentId: text("parent_id"),
    status: commentStatusEnum("status").default("pending").notNull(),
    likeCount: integer("like_count").default(0).notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    postIdIdx: index("comments_post_id_idx").on(table.postId),
    authorIdIdx: index("comments_author_id_idx").on(table.authorId),
    statusIdx: index("comments_status_idx").on(table.status),
    parentIdIdx: index("comments_parent_id_idx").on(table.parentId),
  })
);

// ============================================================
// LIKES
// ============================================================

export const likes = pgTable(
  "likes",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    postId: text("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.postId] }),
    postIdIdx: index("likes_post_id_idx").on(table.postId),
    userIdIdx: index("likes_user_id_idx").on(table.userId),
  })
);

// ============================================================
// BOOKMARKS
// ============================================================

export const bookmarks = pgTable(
  "bookmarks",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    postId: text("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.postId] }),
    postIdIdx: index("bookmarks_post_id_idx").on(table.postId),
    userIdIdx: index("bookmarks_user_id_idx").on(table.userId),
  })
);

// ============================================================
// MEDIA
// ============================================================

export const media = pgTable(
  "media",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    url: text("url").notNull(),
    publicId: text("public_id"),
    alt: text("alt"),
    caption: text("caption"),
    type: mediaTypeEnum("type").default("image").notNull(),
    mimeType: text("mime_type"),
    size: integer("size"),
    width: integer("width"),
    height: integer("height"),
    uploadedBy: text("uploaded_by")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    uploadedByIdx: index("media_uploaded_by_idx").on(table.uploadedBy),
    typeIdx: index("media_type_idx").on(table.type),
  })
);

// ============================================================
// AD UNITS
// ============================================================

export const adUnits = pgTable(
  "ad_units",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    name: text("name").notNull(),
    slot: text("slot").notNull().unique(),
    type: adTypeEnum("type").default("banner").notNull(),
    code: text("code"),
    adSenseSlot: text("adsense_slot"),
    isActive: boolean("is_active").default(true).notNull(),
    impressions: integer("impressions").default(0).notNull(),
    clicks: integer("clicks").default(0).notNull(),
    position: text("position"),
    pages: text("pages").array(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    slotIdx: uniqueIndex("ad_units_slot_idx").on(table.slot),
    isActiveIdx: index("ad_units_is_active_idx").on(table.isActive),
  })
);

// ============================================================
// AI GENERATIONS
// ============================================================

export const aiGenerations = pgTable(
  "ai_generations",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    prompt: text("prompt").notNull(),
    result: text("result"),
    model: text("model").default("claude-sonnet-4-6").notNull(),
    tokensUsed: integer("tokens_used").default(0).notNull(),
    inputTokens: integer("input_tokens").default(0).notNull(),
    outputTokens: integer("output_tokens").default(0).notNull(),
    cost: text("cost").default("0").notNull(),
    type: aiGenerationTypeEnum("type").notNull(),
    postId: text("post_id").references(() => posts.id, { onDelete: "set null" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: text("status").default("completed").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("ai_generations_user_id_idx").on(table.userId),
    typeIdx: index("ai_generations_type_idx").on(table.type),
    createdAtIdx: index("ai_generations_created_at_idx").on(table.createdAt),
  })
);

// ============================================================
// NOTIFICATIONS
// ============================================================

export const notifications = pgTable(
  "notifications",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    title: text("title").notNull(),
    message: text("message"),
    link: text("link"),
    isRead: boolean("is_read").default(false).notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("notifications_user_id_idx").on(table.userId),
    isReadIdx: index("notifications_is_read_idx").on(table.isRead),
  })
);

// ============================================================
// SEO SETTINGS
// ============================================================

export const seoSettings = pgTable("seo_settings", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  siteTitle: text("site_title"),
  siteDescription: text("site_description"),
  siteKeywords: text("site_keywords").array(),
  ogImage: text("og_image"),
  googleVerification: text("google_verification"),
  bingVerification: text("bing_verification"),
  robotsTxt: text("robots_txt"),
  sitemapEnabled: boolean("sitemap_enabled").default(true).notNull(),
  canonicalUrl: text("canonical_url"),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

// ============================================================
// SITE SETTINGS
// ============================================================

export const siteSettings = pgTable("site_settings", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  tagline: text("tagline"),
  description: text("description"),
  logo: text("logo"),
  favicon: text("favicon"),
  email: text("email"),
  socialTwitter: text("social_twitter"),
  socialFacebook: text("social_facebook"),
  socialInstagram: text("social_instagram"),
  socialLinkedin: text("social_linkedin"),
  socialYoutube: text("social_youtube"),
  themeDefault: text("theme_default").default("system").notNull(),
  accentColor: text("accent_color").default("#6366f1").notNull(),
  featCommentsEnabled: boolean("feat_comments_enabled").default(true).notNull(),
  featLikesEnabled: boolean("feat_likes_enabled").default(true).notNull(),
  featBookmarksEnabled: boolean("feat_bookmarks_enabled").default(true).notNull(),
  featNewsletterEnabled: boolean("feat_newsletter_enabled").default(true).notNull(),
  featSearchEnabled: boolean("feat_search_enabled").default(true).notNull(),
  postsPerPage: integer("posts_per_page").default(12).notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

// ============================================================
// NEWSLETTER SUBSCRIBERS
// ============================================================

export const newsletterSubscribers = pgTable(
  "newsletter_subscribers",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    email: text("email").notNull().unique(),
    name: text("name"),
    isConfirmed: boolean("is_confirmed").default(false).notNull(),
    confirmToken: text("confirm_token"),
    unsubscribeToken: text("unsubscribe_token"),
    subscribedAt: timestamp("subscribed_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    emailIdx: uniqueIndex("newsletter_subscribers_email_idx").on(table.email),
  })
);

// ============================================================
// PAGE VIEWS (Analytics)
// ============================================================

export const pageViews = pgTable(
  "page_views",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    postId: text("post_id").references(() => posts.id, { onDelete: "cascade" }),
    path: text("path").notNull(),
    referrer: text("referrer"),
    userAgent: text("user_agent"),
    country: text("country"),
    device: text("device"),
    sessionId: text("session_id"),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (table) => ({
    postIdIdx: index("page_views_post_id_idx").on(table.postId),
    createdAtIdx: index("page_views_created_at_idx").on(table.createdAt),
    pathIdx: index("page_views_path_idx").on(table.path),
  })
);

// ============================================================
// RELATIONS
// ============================================================

export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts),
  comments: many(comments),
  likes: many(likes),
  bookmarks: many(bookmarks),
  media: many(media),
  aiGenerations: many(aiGenerations),
  notifications: many(notifications),
  accounts: many(accounts),
  sessions: many(sessions),
  postRevisions: many(postRevisions),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, { fields: [posts.authorId], references: [users.id] }),
  category: one(categories, { fields: [posts.categoryId], references: [categories.id] }),
  postTags: many(postTags),
  comments: many(comments),
  likes: many(likes),
  bookmarks: many(bookmarks),
  aiGenerations: many(aiGenerations),
  revisions: many(postRevisions),
  pageViews: many(pageViews),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, { fields: [categories.parentId], references: [categories.id] }),
  children: many(categories),
  posts: many(posts),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  postTags: many(postTags),
}));

export const postTagsRelations = relations(postTags, ({ one }) => ({
  post: one(posts, { fields: [postTags.postId], references: [posts.id] }),
  tag: one(tags, { fields: [postTags.tagId], references: [tags.id] }),
}));

export const commentsRelations = relations(comments, ({ one, many }) => ({
  author: one(users, { fields: [comments.authorId], references: [users.id] }),
  post: one(posts, { fields: [comments.postId], references: [posts.id] }),
  parent: one(comments, { fields: [comments.parentId], references: [comments.id] }),
  replies: many(comments),
}));

export const likesRelations = relations(likes, ({ one }) => ({
  user: one(users, { fields: [likes.userId], references: [users.id] }),
  post: one(posts, { fields: [likes.postId], references: [posts.id] }),
}));

export const bookmarksRelations = relations(bookmarks, ({ one }) => ({
  user: one(users, { fields: [bookmarks.userId], references: [users.id] }),
  post: one(posts, { fields: [bookmarks.postId], references: [posts.id] }),
}));

export const mediaRelations = relations(media, ({ one }) => ({
  uploadedBy: one(users, { fields: [media.uploadedBy], references: [users.id] }),
}));

export const aiGenerationsRelations = relations(aiGenerations, ({ one }) => ({
  user: one(users, { fields: [aiGenerations.userId], references: [users.id] }),
  post: one(posts, { fields: [aiGenerations.postId], references: [posts.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));

export const postRevisionsRelations = relations(postRevisions, ({ one }) => ({
  post: one(posts, { fields: [postRevisions.postId], references: [posts.id] }),
  author: one(users, { fields: [postRevisions.authorId], references: [users.id] }),
}));

export const pageViewsRelations = relations(pageViews, ({ one }) => ({
  post: one(posts, { fields: [pageViews.postId], references: [posts.id] }),
}));

// ============================================================
// TYPE EXPORTS
// ============================================================

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Tag = typeof tags.$inferSelect;
export type NewTag = typeof tags.$inferInsert;
export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;
export type Like = typeof likes.$inferSelect;
export type Bookmark = typeof bookmarks.$inferSelect;
export type Media = typeof media.$inferSelect;
export type NewMedia = typeof media.$inferInsert;
export type AdUnit = typeof adUnits.$inferSelect;
export type NewAdUnit = typeof adUnits.$inferInsert;
export type AiGeneration = typeof aiGenerations.$inferSelect;
export type NewAiGeneration = typeof aiGenerations.$inferInsert;
export type Notification = typeof notifications.$inferSelect;
export type SeoSettings = typeof seoSettings.$inferSelect;
export type SiteSettings = typeof siteSettings.$inferSelect;
export type PageView = typeof pageViews.$inferSelect;
