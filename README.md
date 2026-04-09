# Enterprise CMS

A world-class, production-ready content management system built with Next.js 14, TypeScript, Neon PostgreSQL, Drizzle ORM, NextAuth v5, and Claude Sonnet AI.

## Features

- **Admin Panel** — Full-featured CMS dashboard with post editor (Tiptap), AI Studio, media library, user management, ad manager, analytics
- **AI Content Generation** — Claude Sonnet 4.6 powered article generation, text improvement, SEO metadata, tag suggestions, translation
- **Authentication** — Google, GitHub, Twitter/X OAuth + email magic link (NextAuth v5)
- **Rich Text Editor** — Tiptap with headings, tables, code blocks, image upload, YouTube embeds
- **SEO Optimized** — generateMetadata(), JSON-LD structured data, dynamic sitemap.xml, robots.txt
- **Performance** — ISR, Redis caching, Edge Runtime, next/image optimization, bundle analysis
- **Search** — Algolia-powered instant search
- **Advertisement System** — Google AdSense + custom ad slots with impression/click tracking
- **Analytics** — Vercel Analytics + custom dashboard with Recharts
- **Email** — Resend for welcome, comment notifications, weekly digest
- **PWA** — manifest.json, offline support
- **Dark/Light Mode** — next-themes with system preference
- **Responsive** — Mobile-first Tailwind CSS design

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 14 (App Router) | Framework |
| TypeScript (strict) | Language |
| Neon PostgreSQL | Database |
| Drizzle ORM | ORM + Migrations |
| NextAuth v5 | Authentication |
| Anthropic Claude Sonnet | AI Content |
| Cloudinary | Media Storage |
| Upstash Redis | Caching + Rate Limiting |
| Algolia | Search |
| Resend | Email |
| Tailwind CSS + shadcn/ui | Styling |
| Framer Motion | Animations |
| Tiptap | Rich Text Editor |
| Recharts | Charts |
| Vercel | Deployment |

## Getting Started

### 1. Prerequisites

- Node.js 20+
- npm or pnpm
- A Neon PostgreSQL database
- Accounts for: Cloudinary, Upstash, Algolia, Resend, Anthropic

### 2. Clone and Install

```bash
git clone https://github.com/yourusername/enterprise-cms.git
cd enterprise-cms
npm install
```

### 3. Configure Environment Variables

```bash
cp .env.example .env.local
```

Fill in all variables in `.env.local`. See `.env.example` for descriptions.

### 4. Set Up Database

Run the initial migration:

```bash
# Using Drizzle Kit (recommended)
npm run db:push

# Or apply the SQL migration directly to your Neon database:
# Copy the contents of migrations/0000_initial_schema.sql to Neon's SQL editor
```

### 5. Seed Sample Data

```bash
npm run db:seed
```

This creates:
- Admin user (`admin@example.com`)
- 5 sample categories
- 8 sample tags
- 5 sample posts
- Ad unit slots

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 7. Access Admin Panel

Navigate to [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard)

Sign in with your configured OAuth provider or email magic link.

**Note:** The first user needs to be manually set as admin in the database:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

## Project Structure

```
cms/
├── app/
│   ├── (auth)/          # Login, register pages
│   ├── (admin)/         # Admin panel (protected)
│   ├── (public)/        # Public-facing pages
│   ├── api/             # API routes
│   ├── onboarding/      # User onboarding
│   └── layout.tsx       # Root layout
├── components/
│   ├── ui/              # shadcn/ui components
│   ├── admin/           # Admin-specific components
│   ├── public/          # Public-facing components
│   ├── auth/            # Auth components
│   └── shared/          # Shared components
├── lib/
│   ├── db/              # Drizzle schema + queries
│   ├── ai/              # Claude AI integration
│   ├── auth/            # NextAuth config
│   ├── cache/           # Redis utilities
│   ├── email/           # Resend email
│   ├── search/          # Algolia integration
│   ├── utils/           # Utility functions
│   └── validations/     # Zod schemas
├── hooks/               # Custom React hooks
├── types/               # TypeScript type definitions
├── migrations/          # SQL migration files
├── scripts/             # Seed script
├── tests/               # Vitest + Playwright tests
└── public/              # Static files + PWA manifest
```

## Admin Panel Sections

| Section | URL | Description |
|---|---|---|
| Dashboard | `/admin/dashboard` | Stats, charts, quick actions |
| Posts | `/admin/posts` | Create, edit, manage posts |
| Categories | `/admin/categories` | Nested category tree |
| Tags | `/admin/tags` | Tag management with colors |
| Media | `/admin/media` | Image/file library |
| Users | `/admin/users` | User management + roles |
| Ads | `/admin/ads` | Ad unit management |
| Analytics | `/admin/analytics` | Traffic + engagement |
| AI Studio | `/admin/ai-studio` | AI content generation |
| Settings | `/admin/settings` | Site configuration |

## AI Features

All AI features use **Claude Sonnet 4.6** (claude-sonnet-4-6):

- **Article Generation** — Full article from topic, tone, length, keywords
- **Excerpt Generation** — Auto-generate article summary
- **Text Improvement** — Improve, expand, simplify, translate
- **SEO Metadata** — Auto-generate title, description, keywords
- **Tag Suggestions** — Analyze content and suggest tags
- **Batch Generation** — Queue multiple articles via Vercel Cron

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Connect repo to Vercel
3. Add all environment variables in Vercel dashboard
4. Deploy

The `vercel.json` includes cron jobs for:
- Weekly digest email (Monday 9am)
- Batch AI generation (every 6 hours)
- Scheduled post publishing (every 5 minutes)

### Database Migration in Production

```bash
npm run db:push
```

Run this in your CI pipeline or Vercel build command.

## Testing

```bash
# Unit tests
npm run test

# Unit tests with coverage
npm run test:coverage

# E2E tests (requires running dev server)
npm run test:e2e

# E2E with UI
npx playwright test --ui
```

## Environment Variables Reference

See `.env.example` for the full list of required environment variables.

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | Neon PostgreSQL connection string |
| `NEXTAUTH_SECRET` | ✅ | 32+ char secret (use `openssl rand -base64 32`) |
| `NEXTAUTH_URL` | ✅ | App URL (e.g., https://yourdomain.com) |
| `GOOGLE_CLIENT_ID` | ✅ | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | ✅ | Google OAuth client secret |
| `GITHUB_ID` | ✅ | GitHub OAuth app ID |
| `GITHUB_SECRET` | ✅ | GitHub OAuth app secret |
| `ANTHROPIC_API_KEY` | ✅ | Claude API key |
| `CLOUDINARY_CLOUD_NAME` | ✅ | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | ✅ | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ | Cloudinary API secret |
| `RESEND_API_KEY` | ✅ | Resend email API key |
| `UPSTASH_REDIS_REST_URL` | ✅ | Upstash Redis URL |
| `UPSTASH_REDIS_REST_TOKEN` | ✅ | Upstash Redis token |
| `ALGOLIA_APP_ID` | ✅ | Algolia application ID |
| `ALGOLIA_API_KEY` | ✅ | Algolia admin API key |
| `TWITTER_CLIENT_ID` | Optional | Twitter OAuth 2.0 client ID |
| `TWITTER_CLIENT_SECRET` | Optional | Twitter OAuth 2.0 client secret |
| `CRON_SECRET` | Optional | Secret for Vercel Cron jobs |

## License

MIT
