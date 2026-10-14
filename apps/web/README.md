# Sandeshaya Web Application (`apps/web`)

Next.js application powering the public news portal and editorial CMS of Sandeshaya.

## Stack & Architecture

- **Framework:** Next.js 16 (App Router)
- **UI & React:** React 19, Vanilla CSS & Tailwind CSS v4 design tokens
- **Type Safety:** TypeScript 5 (Strict Mode)
- **Code Quality:** ESLint 9 (Flat Config) & Prettier
- **Domain Organization:** Feature modules under `src/features/` with thin routing wrappers under `src/app/`

## Project Structure

```text
src/
├── app/                  # Next.js App Router (Routing only, no business logic)
│   ├── (public)/         # Public news website routes (Homepage, Category, Article, Search)
│   ├── (admin)/          # Editorial CMS routes (Dashboard, Articles, Media, Ticker, Ads)
│   ├── api/              # Server-only Route Handlers
│   ├── layout.tsx        # Root layout with fonts and design tokens
│   ├── globals.css       # Tailwind v4 theme definitions
│   ├── not-found.tsx     # 404 handler
│   └── error.tsx         # Global error boundary
├── features/             # Bounded feature domains
│   ├── articles/         # Article display, hero, grids, queries, actions
│   ├── ticker/           # Breaking news ticker
│   ├── engagement/       # Reader comments, optimistic likes, social share
│   ├── ads/              # Advertisement placements and banners
│   ├── weather/          # Weather widget and service
│   ├── media/            # Direct-to-storage upload, CDN responsive image
│   ├── cms/              # Editorial authoring, state actions, dashboard
│   └── auth/             # Login and session handling
├── components/           # Shared components
│   ├── ui/               # Button, Badge, Card, Input, Textarea, Dialog, Skeleton
│   └── layout/           # Masthead, CategoryNav, MobileDrawer, Footer, AdminLayout, SiteLayout
├── hooks/                # Cross-feature hooks (useDebounce, useScrollLock, useMediaQuery)
├── lib/                  # Utilities (auth, db, media-client, safe-action, metadata)
├── types/                # Shared application types
└── constants/            # Typed routes, categories, and roles
```

## Getting Started

### 1. Environment Configuration

Copy the sample environment file:

```bash
cp .env.example .env.local
```

### 2. Available Commands

```bash
# Run development server
npm run dev

# Run TypeScript strict typecheck
npm run typecheck

# Run ESLint
npm run lint

# Build for production
npm run build

# Start production server
npm start
```
