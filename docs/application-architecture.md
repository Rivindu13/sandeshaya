# Sandeshaya — Application Architecture

> **Status**: Approved design document — do not implement until each phase is confirmed.  
> **Stack**: Next.js 16 (App Router) · React 19 · TypeScript 5 (strict) · Tailwind CSS v4  
> **Monorepo**: `apps/web` (Next.js) · `packages/db` (Drizzle ORM) · `packages/media` (storage adapter)  
> **Last updated**: 2026-10-14

---

## 1. System Context

```mermaid
C4Context
  title Sandeshaya — System Context

  Person(reader, "Reader", "Public visitor browsing news on any device")
  Person(editor, "Editor x2", "Writes and submits articles for review")
  Person(admin, "Admin x1", "Approves content, manages lead story, ticker, ads")

  System(sandeshaya, "Sandeshaya Web App", "Next.js modular monolith — public site + admin CMS")

  System_Ext(postgres, "PostgreSQL", "Articles, users, media metadata, audit log")
  System_Ext(storage, "Object Storage S3-compatible", "Private originals and Public renditions")
  System_Ext(cdn, "CDN", "Delivers approved public media renditions")
  System_Ext(weather, "Weather API", "Current conditions for homepage widget")
  System_Ext(otp, "OTP / Email Provider", "Login verification codes")

  Rel(reader, sandeshaya, "Reads news, comments, shares")
  Rel(editor, sandeshaya, "Creates/edits drafts, uploads media")
  Rel(admin, sandeshaya, "Approves, publishes, manages ticker/ads/lead")
  Rel(sandeshaya, postgres, "Reads/writes — private network only")
  Rel(sandeshaya, storage, "Upload + signed URL — server-side only")
  Rel(sandeshaya, cdn, "Serves public media renditions")
  Rel(sandeshaya, weather, "Fetches conditions — server-side only")
  Rel(sandeshaya, otp, "Sends login OTP")
```

---

## 2. Module Boundaries

```mermaid
graph TD
  subgraph "apps/web — Next.js App Router"
    subgraph "Public Surface"
      HP["Homepage /"]
      CAT["Category Pages /category/slug"]
      ART["Article Pages /article/slug"]
      SEARCH["Search /search"]
    end

    subgraph "Admin Surface route group"
      ALOGIN["Login /admin/login"]
      ADASH["Dashboard /admin"]
      ACMS["Article Editor /admin/articles/id"]
      AMEDIA["Media Library /admin/media"]
      ATICKER["Ticker Manager /admin/ticker"]
      AADS["Ad Manager /admin/ads"]
    end

    subgraph "API Layer Route Handlers"
      RAUTH["POST /api/auth/... Auth.js"]
      RMEDIA["POST /api/media/upload-url"]
      RTICKER["GET POST /api/ticker"]
      RLIKE["POST /api/articles/slug/like"]
      RCOMMENT["POST /api/articles/slug/comments"]
    end

    subgraph "Feature Modules src/features/"
      FAUTH["auth"]
      FCMS["cms"]
      FARTICLES["articles"]
      FMEDIA["media"]
      FTICKER["ticker"]
      FADS["ads"]
      FWEATHER["weather"]
      FENGAGEMENT["engagement"]
    end

    subgraph "Shared UI src/components/ui/"
      UI["Button · Badge · Card · Input · Dialog · Skeleton"]
    end

    subgraph "Shared Layout src/components/layout/"
      LAYOUT["Masthead · CategoryNav · Footer · MobileDrawer · AdminLayout"]
    end
  end

  subgraph "packages/"
    DB["packages/db — Drizzle schema + migrations + queries"]
    MEDIA["packages/media — Storage adapter interface"]
    CONFIG["packages/config — Validated env vars"]
  end

  HP --> FARTICLES
  ART --> FARTICLES
  CAT --> FARTICLES
  ADASH --> FCMS
  ACMS --> FCMS
  ACMS --> FMEDIA
  ATICKER --> FTICKER
  AADS --> FADS

  FARTICLES --> DB
  FCMS --> DB
  FTICKER --> DB
  FADS --> DB
  FMEDIA --> MEDIA
  FAUTH --> RAUTH

  DB --> postgres[(PostgreSQL)]
  MEDIA --> storage[(Object Storage)]
```

---

## 3. Complete Annotated Folder Tree

```
apps/web/
├── src/
│   │
│   ├── app/                          # Next.js App Router — routing ONLY, no logic
│   │   ├── layout.tsx                # Root layout: fonts, global providers
│   │   ├── globals.css               # Tailwind v4 @theme design tokens
│   │   ├── not-found.tsx             # Global 404
│   │   ├── error.tsx                 # Global error boundary (client component)
│   │   │
│   │   ├── (public)/                 # Route group — public layout
│   │   │   ├── layout.tsx            # Wraps public pages with SiteLayout
│   │   │   ├── page.tsx              # Homepage → delegates to HomepageView
│   │   │   ├── category/
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx      # → CategoryView
│   │   │   ├── article/
│   │   │   │   └── [slug]/
│   │   │   │       ├── page.tsx      # → ArticleView
│   │   │   │       └── opengraph-image.tsx
│   │   │   └── search/
│   │   │       └── page.tsx          # → SearchView
│   │   │
│   │   ├── (admin)/                  # Route group — admin layout + auth guard
│   │   │   ├── layout.tsx            # Middleware-enforced auth + AdminLayout shell
│   │   │   ├── login/
│   │   │   │   └── page.tsx          # → LoginView (unauthenticated allowed)
│   │   │   ├── page.tsx              # → DashboardView
│   │   │   ├── articles/
│   │   │   │   ├── page.tsx          # → ArticleListView
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx      # → ArticleEditorView (client-heavy: Tiptap)
│   │   │   ├── media/
│   │   │   │   └── page.tsx          # → MediaLibraryView
│   │   │   ├── ticker/
│   │   │   │   └── page.tsx          # → TickerManagerView
│   │   │   └── ads/
│   │   │       └── page.tsx          # → AdManagerView
│   │   │
│   │   └── api/                      # Route Handlers — server-only endpoints
│   │       ├── auth/
│   │       │   └── [...nextauth]/
│   │       │       └── route.ts      # Auth.js catch-all handler
│   │       ├── articles/
│   │       │   └── [slug]/
│   │       │       ├── like/
│   │       │       │   └── route.ts  # POST like (rate-limited)
│   │       │       └── comments/
│   │       │           └── route.ts  # GET / POST comments
│   │       ├── media/
│   │       │   └── upload-url/
│   │       │       └── route.ts      # POST → signed upload URL
│   │       ├── ticker/
│   │       │   └── route.ts          # GET active ticker items
│   │       └── weather/
│   │           └── route.ts          # GET weather (server-side cached proxy)
│   │
│   ├── features/                     # Feature modules — each is a bounded domain
│   │   │
│   │   ├── articles/                 # Domain: public article display
│   │   │   ├── components/
│   │   │   │   ├── ArticleCard.tsx        # Card: image + category + headline + meta
│   │   │   │   ├── ArticleCardGrid.tsx    # Responsive grid of cards
│   │   │   │   ├── ArticleHero.tsx        # Large hero with overlay text
│   │   │   │   ├── ArticleBody.tsx        # Rich body from Tiptap JSON
│   │   │   │   ├── ArticleMeta.tsx        # Author, date, read count
│   │   │   │   ├── CategoryBadge.tsx      # Red pill badge
│   │   │   │   ├── MostReadSidebar.tsx    # Numbered trending list
│   │   │   │   ├── RelatedArticles.tsx    # 3-col card grid at article end
│   │   │   │   └── TopicTags.tsx          # Tag pills: Politics, Parliament...
│   │   │   ├── views/
│   │   │   │   ├── HomepageView.tsx       # RSC: hero + grids + ticker + weather
│   │   │   │   ├── CategoryView.tsx       # RSC: filtered article grid
│   │   │   │   ├── ArticleView.tsx        # RSC + client engagement islands
│   │   │   │   └── SearchView.tsx         # RSC + client search input
│   │   │   ├── hooks/
│   │   │   │   └── useArticleShare.ts     # Copy URL, native share API
│   │   │   ├── actions/
│   │   │   │   └── articleActions.ts      # Server Actions: recordView
│   │   │   ├── queries/
│   │   │   │   └── articleQueries.ts      # Drizzle queries — repository pattern
│   │   │   └── types.ts
│   │   │
│   │   ├── ticker/                   # Domain: breaking-news ticker
│   │   │   ├── components/
│   │   │   │   └── BreakingNewsTicker.tsx # Client: scroll animation
│   │   │   ├── actions/
│   │   │   │   └── tickerActions.ts       # Server Actions: admin CRUD
│   │   │   ├── queries/
│   │   │   │   └── tickerQueries.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── engagement/               # Domain: comments, likes, views, share
│   │   │   ├── components/
│   │   │   │   ├── CommentForm.tsx        # Client: RHF + Zod validation
│   │   │   │   ├── CommentList.tsx        # RSC: server-fetched comments
│   │   │   │   ├── LikeButton.tsx         # Client: optimistic update (React 19)
│   │   │   │   └── SocialShareBar.tsx     # Share, email, link, bookmark
│   │   │   ├── actions/
│   │   │   │   └── engagementActions.ts   # Server Actions: submitComment, toggleLike
│   │   │   ├── hooks/
│   │   │   │   └── useOptimisticLike.ts   # useOptimistic wrapper
│   │   │   └── types.ts
│   │   │
│   │   ├── ads/                      # Domain: advertisement placements
│   │   │   ├── components/
│   │   │   │   ├── AdBanner.tsx           # Renders by placement slot
│   │   │   │   └── AdPlaceholder.tsx      # Fallback when no ad is configured
│   │   │   ├── queries/
│   │   │   │   └── adQueries.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── weather/                  # Domain: weather widget
│   │   │   ├── components/
│   │   │   │   └── WeatherCard.tsx        # Degrades gracefully on API failure
│   │   │   ├── services/
│   │   │   │   └── weatherService.ts      # Server-side fetch + revalidate cache
│   │   │   └── types.ts
│   │   │
│   │   ├── media/                    # Domain: upload + display
│   │   │   ├── components/
│   │   │   │   ├── MediaUploader.tsx      # Client: requests signed URL, PUT to storage
│   │   │   │   ├── MediaLibraryGrid.tsx
│   │   │   │   └── ResponsiveImage.tsx    # next/image with CDN loader
│   │   │   ├── views/
│   │   │   │   └── MediaLibraryView.tsx
│   │   │   ├── actions/
│   │   │   │   └── mediaActions.ts        # Server Action: requestUploadUrl
│   │   │   └── types.ts
│   │   │
│   │   ├── cms/                      # Domain: article authoring (admin only)
│   │   │   ├── components/
│   │   │   │   ├── ArticleEditor.tsx      # Tiptap rich-text (client)
│   │   │   │   ├── ArticleForm.tsx        # RHF + Zod: title, slug, category
│   │   │   │   ├── ArticleStatusBadge.tsx # draft / pending / published
│   │   │   │   ├── BylineFields.tsx       # Author + photographer credit
│   │   │   │   └── ArticleStateActions.tsx # Submit / Approve / Publish / Reject
│   │   │   ├── views/
│   │   │   │   ├── ArticleEditorView.tsx
│   │   │   │   ├── ArticleListView.tsx
│   │   │   │   ├── DashboardView.tsx
│   │   │   │   ├── TickerManagerView.tsx
│   │   │   │   └── AdManagerView.tsx
│   │   │   ├── actions/
│   │   │   │   └── cmsActions.ts          # Server Actions: save, submit, approve, publish
│   │   │   ├── queries/
│   │   │   │   └── cmsQueries.ts
│   │   │   └── types.ts
│   │   │
│   │   └── auth/                     # Domain: identity + session
│   │       ├── components/
│   │       │   └── LoginForm.tsx          # Client: RHF + Zod: email/phone + OTP
│   │       ├── views/
│   │       │   └── LoginView.tsx
│   │       ├── lib/
│   │       │   └── auth.config.ts         # Auth.js providers, callbacks, role claims
│   │       └── types.ts
│   │
│   ├── components/                   # Shared — used across features
│   │   ├── ui/                       # Primitive design-system components
│   │   │   ├── Button.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Textarea.tsx
│   │   │   ├── Dialog.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   └── index.ts              # Barrel export
│   │   │
│   │   └── layout/                   # Structural site-shell components
│   │       ├── SiteLayout.tsx         # Public shell: Masthead + Nav + Footer
│   │       ├── Masthead.tsx           # Sinhala logo + SANDESHAYA wordmark
│   │       ├── CategoryNav.tsx        # Nav: tabs + search + hamburger
│   │       ├── MobileDrawer.tsx       # Off-canvas nav
│   │       ├── Footer.tsx
│   │       └── AdminLayout.tsx        # Admin shell: sidebar + topbar
│   │
│   ├── hooks/                        # Cross-feature generic hooks
│   │   ├── useDebounce.ts
│   │   ├── useScrollLock.ts           # Locks body scroll when drawer is open
│   │   └── useMediaQuery.ts
│   │
│   ├── lib/                          # Framework plumbing — not feature logic
│   │   ├── auth.ts                   # Auth.js singleton (server-only)
│   │   ├── db.ts                     # Drizzle db instance (server-only)
│   │   ├── media-client.ts           # packages/media adapter instance
│   │   ├── safe-action.ts            # Typed Server Action wrapper with error envelope
│   │   └── metadata.ts               # generateMetadata helpers for OG + Twitter
│   │
│   ├── types/                        # Globally shared TypeScript types
│   │   ├── session.ts                # Session + role types
│   │   ├── api.ts                    # Shared API response envelope
│   │   └── next.d.ts                 # Next.js type augmentations
│   │
│   └── constants/                    # App-wide constants — no logic
│       ├── routes.ts                 # Typed route string constants
│       ├── categories.ts             # Category slug ↔ display label
│       └── roles.ts                  # "admin" | "editor" role literals
│
├── public/
│   └── images/                       # Static assets: og-fallback, favicon source
│
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── package.json
└── README.md

packages/
├── db/
│   ├── src/
│   │   ├── schema/
│   │   │   ├── users.ts
│   │   │   ├── articles.ts
│   │   │   ├── categories.ts
│   │   │   ├── media-assets.ts       # Matches storage-architecture.md spec
│   │   │   ├── ticker-items.ts
│   │   │   ├── ads.ts
│   │   │   ├── comments.ts
│   │   │   └── audit-log.ts
│   │   ├── migrations/               # Drizzle-generated SQL — version controlled
│   │   └── index.ts                  # Exports { db, schema }
│   ├── drizzle.config.ts
│   └── package.json
│
├── media/
│   ├── src/
│   │   ├── types.ts                  # MediaAdapter interface (server-only)
│   │   ├── s3-adapter.ts             # S3-compatible implementation
│   │   └── index.ts                  # Adapter factory
│   └── package.json
│
└── config/
    ├── src/
    │   └── env.ts                    # Zod-validated env — app fails at startup if invalid
    └── package.json
```

---

## 4. Data Flow Diagrams

### 4a. Public Article Read — Zero Client JS for Data

```mermaid
sequenceDiagram
  participant Browser
  participant NextServer as "Next.js RSC"
  participant Queries as "articleQueries.ts"
  participant PG as PostgreSQL
  participant CDN

  Browser->>NextServer: GET /article/slug
  NextServer->>Queries: getBySlug(slug)
  Queries->>PG: SELECT ... WHERE slug = $1
  PG-->>Queries: article row + media object keys
  Queries-->>NextServer: typed Article object
  NextServer->>NextServer: generateMetadata() — OG + Twitter tags
  NextServer-->>Browser: Streamed HTML + RSC payload
  Browser->>CDN: GET /media/thumbnail.webp
  CDN-->>Browser: optimized WebP rendition
  Note over Browser: Zero subsequent API calls for article data
```

### 4b. CMS Article Save — Server Action Pattern

```mermaid
sequenceDiagram
  participant Editor as "Editor Browser"
  participant Form as "ArticleForm Client"
  participant SA as "cmsActions.saveArticle"
  participant Auth as "Auth.js"
  participant Zod
  participant DB as "packages/db"
  participant Audit as "audit_log table"

  Editor->>Form: Types title, body, category
  Form->>SA: invoke Server Action
  SA->>Auth: getSession() — verify role
  SA->>Zod: safeParse(formData)
  Zod-->>SA: validated ArticleDraft or ZodError
  SA->>DB: upsert article (status: draft)
  SA->>Audit: insert audit event
  DB-->>SA: updated article id
  SA-->>Form: success true / error message
  Form-->>Editor: Toast notification
```

### 4c. Media Upload — No Secret Keys in Browser

```mermaid
sequenceDiagram
  participant Editor as "Editor Browser"
  participant Uploader as "MediaUploader Client"
  participant SA as "mediaActions.requestUploadUrl"
  participant MediaPkg as "packages/media S3 adapter"
  participant Storage as "Object Storage"
  participant DB as "packages/db"

  Editor->>Uploader: Selects file
  Uploader->>SA: requestUploadUrl(filename, size, mimeType)
  SA->>SA: verify session + file type + size limits
  SA->>MediaPkg: generateSignedUploadUrl(key, options)
  MediaPkg->>Storage: presign PUT (short expiry, scoped)
  Storage-->>MediaPkg: signed URL
  MediaPkg-->>SA: uploadUrl + objectKey
  SA-->>Uploader: uploadUrl + objectKey
  Uploader->>Storage: PUT file directly
  Storage-->>Uploader: 200 OK
  Uploader->>SA: confirmUpload(objectKey)
  SA->>DB: insert media_assets (status: quarantine)
  Note over Storage: Worker validates + generates renditions asynchronously
```

---

## 5. Design Patterns — Justified Usage

| Pattern                                 | Location                                                  | Justification                                                                                                                                                                                                                                                                 |
| --------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Repository**                          | `features/*/queries/*.ts`                                 | Isolates Drizzle queries from feature/view logic. Testable with a mock DB; swappable if a cache layer is added later. Feature code calls `getArticleBySlug()`, not raw SQL.                                                                                                   |
| **Adapter**                             | `packages/media` — `MediaAdapter` interface + `S3Adapter` | The project README states explicitly: _"Keep the storage provider behind a small application interface."_ The interface is declared once; the concrete S3 implementation is injected via `lib/media-client.ts`. A switch to R2 or B2 requires changing only the adapter file. |
| **Server Actions as typed Commands**    | `features/*/actions/*.ts`                                 | Each action is named by intent (`publishArticle`, `submitForReview`) — not generic CRUD. Built-in CSRF safety, TypeScript end-to-end, co-located with the domain. Eliminates a separate REST API surface for mutations.                                                       |
| **View / Component split**              | `features/*/views/` vs `features/*/components/`           | Views = RSC page assemblies that fetch data and compose layout. Components = display units with no data-fetching. Keeps page files thin (~10 lines), components independently testable.                                                                                       |
| **Composition via Layout Route Groups** | `(public)/layout.tsx`, `(admin)/layout.tsx`               | Each group gets its own shell (SiteLayout vs AdminLayout) without prop drilling or conditional rendering. Auth guard logic lives in the admin layout, not spread across pages.                                                                                                |
| **Optimistic UI**                       | `LikeButton` + `useOptimisticLike`                        | React 19 `useOptimistic` — likes and view counts update immediately. Server Action reconciles real count. Improves perceived performance for high-frequency, low-stakes interactions.                                                                                         |
| **Graceful Degradation**                | `WeatherCard`, `AdBanner`                                 | WEATHER-01 requires homepage not to break on weather outage. RSC `try/catch` returns `null` on failure; component renders nothing or a fallback — homepage is never broken.                                                                                                   |
| **Validated Env at startup**            | `packages/config/src/env.ts` (Zod)                        | App refuses to start with a missing/malformed env var. Eliminates a whole class of "works locally, fails in production" deployment bugs.                                                                                                                                      |
| **Typed Route Constants**               | `constants/routes.ts`                                     | All `href` values come from one typed object. Prevents silent broken links when a route slug changes, caught by TypeScript.                                                                                                                                                   |

---

## 6. Route Map

| Route                  | RSC or Client         | Auth Required   | Requirements                     |
| ---------------------- | --------------------- | --------------- | -------------------------------- |
| `/`                    | RSC                   | No              | NEWS-01, NEWS-03, WEATHER-01     |
| `/category/[slug]`     | RSC                   | No              | NEWS-01                          |
| `/article/[slug]`      | RSC + Client islands  | No              | SEO-01, ENG-01, SHARE-01, CMS-03 |
| `/search`              | RSC + Client input    | No              | —                                |
| `/admin/login`         | Client                | No              | AUTH-01–03                       |
| `/admin`               | RSC                   | Admin or Editor | —                                |
| `/admin/articles`      | RSC                   | Admin or Editor | CMS-01                           |
| `/admin/articles/[id]` | Client-heavy (Tiptap) | Admin or Editor | CMS-01–03, MEDIA-01              |
| `/admin/media`         | RSC + Client uploader | Admin or Editor | MEDIA-01, MEDIA-02               |
| `/admin/ticker`        | RSC + Client form     | Admin only      | NEWS-03                          |
| `/admin/ads`           | RSC + Client form     | Admin only      | ADS-01                           |

---

## 7. State Management

| Concern                              | Tool                                   | Rationale                                                          |
| ------------------------------------ | -------------------------------------- | ------------------------------------------------------------------ |
| Server/database data on public pages | React Server Components + `revalidate` | Zero client bundle; ideal for SEO; no hooks needed                 |
| Article / CMS mutations              | Next.js Server Actions                 | Typed, CSRF-safe, co-located with domain                           |
| Form state (login, article, ticker)  | React Hook Form + Zod                  | Uncontrolled inputs, schema shared client + server                 |
| Auth session                         | Auth.js `useSession`                   | Single source of truth                                             |
| Optimistic likes/bookmarks           | React 19 `useOptimistic`               | Built-in; no library needed                                        |
| Mobile drawer open/close             | `useState` in `MobileDrawer`           | Purely local UI state                                              |
| Global client store                  | **None at project start**              | Add Zustand only if genuinely cross-component client state emerges |

---

## 8. Error Handling

| Layer                         | Mechanism                                                          |
| ----------------------------- | ------------------------------------------------------------------ |
| RSC data fetch failure        | `try/catch` → `notFound()` or null fallback prop                   |
| Server Action failure         | Return `{ success: false, error: string }` — never throw to client |
| Route-level crash             | `error.tsx` per segment — user-friendly error page                 |
| Not found                     | `not-found.tsx` + `notFound()` helper                              |
| Widget failure (weather, ads) | Component-level fallback — homepage never breaks                   |
| Auth failure                  | Next.js middleware redirect to `/admin/login`                      |
| Upload failure                | Client catches PUT error — retry UI                                |
| Validation                    | Zod `safeParse()` — typed error, never throws                      |

---

## 9. Testing Pyramid

| Layer           | Tool                     | Key Cases                                                                                                     |
| --------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| **Unit**        | Vitest                   | Article state transitions, slug canonicalization, Zod schemas, role permission helpers                        |
| **Component**   | Vitest + Testing Library | RSC + Client components render correctly; keyboard accessibility; skeleton states                             |
| **Integration** | Vitest                   | Route Handlers with auth guards; DB round-trips; upload URL generation; Auth callbacks                        |
| **E2E**         | Playwright               | Editor draft → submit → admin approve → publish → reader reads; role bypass attempts; XSS upload; rate limits |

---

## 10. Anti-Patterns to Avoid

| Anti-pattern                                           | Reason excluded                                                                                            |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `useEffect` for data-fetching on server-rendered pages | RSC fetches server-side; `useEffect` adds waterfall + inflates client bundle                               |
| Global state for server data                           | RSC + `revalidate` replace this entirely                                                                   |
| One giant route handler for all article operations     | Separate Route Handlers per resource/verb — easier to rate-limit, auth, and test independently             |
| `any` in Server Actions or queries                     | All actions and queries are typed end-to-end                                                               |
| Cross-feature imports between feature directories      | Cross-feature dependencies go through `components/ui/` or `components/layout/` only                        |
| CMS logic imported by public article pages             | `features/cms` is never imported by `(public)` routes                                                      |
| Cloud secrets in client code                           | All storage operations go through Server Actions — enforced by `packages/media` `server-only` import guard |
| Business logic in `app/` route files                   | `app/` files are thin wrappers: call a View RSC + export `metadata`                                        |

---

## 11. Open Infrastructure Decisions

| #    | Decision                | Recommendation                                                                    |
| ---- | ----------------------- | --------------------------------------------------------------------------------- |
| D-01 | PostgreSQL host         | Confirm: Supabase, Neon, Railway, or self-hosted                                  |
| D-02 | Object storage provider | R2 recommended (no egress fees) — confirm with owner                              |
| D-03 | OTP / email provider    | Resend or AWS SES — confirm                                                       |
| D-04 | npm workspaces vs pnpm  | Start with npm (installed); migrate to pnpm if workspace hoisting becomes painful |
| D-05 | Analytics               | Defer — add as optional `packages/analytics` adapter later                        |
| D-06 | Comment moderation      | Confirm: manual admin approval vs auto-publish with rate-limiting                 |
| D-07 | Sitemap generation      | `next-sitemap` — add in SEO phase                                                 |
| D-08 | Monitoring              | Sentry for errors; confirm with owner                                             |
