# Sandeshaya (සන්දේශය)

National Digital News Platform — Monorepo Architecture.

> **Status:** Approved structure implemented. Ready for development.  
> **Stack:** Next.js 16 (App Router) · React 19 · TypeScript 5 (Strict Mode) · Tailwind CSS v4 · FastAPI · PostgreSQL (SQLAlchemy + Alembic)

---

## Architecture & Monorepo Layout

```text
sandeshaya/
├── apps/
│   └── web/                  # Next.js 16 application (Public news site & Editorial CMS)
│       ├── src/
│       │   ├── app/          # App Router routing layer (thin wrappers)
│       │   │   ├── (public)/ # Public news portal
│       │   │   ├── (admin)/  # Editorial CMS
│       │   │   └── api/      # Server Route Handlers
│       │   ├── features/     # Feature-driven domain modules
│       │   │   ├── articles/ # News feed, lead hero, article views, queries
│       │   │   ├── ticker/   # Breaking news ticker
│       │   │   ├── engagement/# Comments, optimistic likes, social share
│       │   │   ├── ads/      # Dynamic ad placements
│       │   │   ├── weather/  # Weather widget service
│       │   │   ├── media/    # Storage pipeline & CDN images
│       │   │   ├── cms/      # Article editor, workflow states, dashboard
│       │   │   └── auth/     # Authentication & sessions
│       │   ├── components/   # Shared UI primitives & Layout shells
│       │   ├── hooks/        # Reusable generic hooks
│       │   ├── lib/          # Singletons (auth, media-client, safe-action)
│       │   ├── types/        # Global TypeScript types
│       │   └── constants/    # Typed routes, categories, roles
│       ├── .env.example
│       ├── next.config.ts
│       ├── tsconfig.json
│       └── eslint.config.mjs
├── packages/
│   ├── config/               # Zod-validated environment configuration (@sandeshaya/config)
│   └── media/                # Cloud storage adapter interface & S3/R2 client (@sandeshaya/media)
├── docs/                     # Approved architecture, security baseline, and specifications
│   ├── application-architecture.md
│   ├── security-baseline.md
│   ├── storage-architecture.md
│   └── requirements-matrix.md
├── .env.example              # Template environment variables
├── .prettierrc               # Code formatting rules
└── package.json              # Monorepo workspaces definition
```

---

## Getting Started

### Prerequisites

- Node.js LTS (v20+)
- npm (v10+)

### 1. Installation

Install all workspace dependencies from the root:

```bash
npm install
```

### 2. Environment Setup

Copy `.env.example` to `.env.local` inside `apps/web`:

```bash
cp .env.example apps/web/.env.local
```

Configure your PostgreSQL credentials and object storage bucket settings. Do not commit `.env.local` or real cloud secrets.

### 3. Development Commands

```bash
# Start local development server (http://localhost:3000)
npm run dev

# Run TypeScript type check across all workspaces
npm run typecheck

# Run ESLint across all workspaces
npm run lint

# Format codebase with Prettier
npm run format

# Verify formatting without modifying files
npm run format:check

# Production build
npm run build
```

---

## Backend (FastAPI + PostgreSQL)

The FastAPI backend in `backend/` **owns the database**: all tables are defined
in `backend/app/models/` and changed only through Alembic migrations. The web
app never connects to PostgreSQL directly; it calls the API at `API_BASE_URL`.

Run these from `backend/` (Docker Desktop must be running):

```powershell
copy .env.example .env          # then set your own DB_PASSWORD
docker compose up -d            # PostgreSQL 17 on 127.0.0.1:55432
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\alembic upgrade head
.venv\Scripts\python -m app.scripts.seed_categories
.venv\Scripts\python -m app.scripts.seed_sample_articles   # dev only: 21 demo stories
.venv\Scripts\uvicorn app.main:app --reload   # http://127.0.0.1:8000/docs
.venv\Scripts\python -m pytest                # uses a separate sandeshaya_test database
```

### Photos and media storage

Uploads go browser → Next.js (`/api/media/upload`, checks the session) →
backend, which verifies the file really is a JPG/PNG/WebP, re-encodes it
(removing hidden data such as phone GPS location) and stores:

- the original, privately (never served), and
- `article.webp` (1600px), `thumb.webp` (480px) and a watermarked `download.jpg`,
  served publicly at `/media/<id>/...`.

In development the files live in `backend/.local-storage/` (gitignored). Set
`STORAGE_BACKEND` and add the chosen provider (Cloudflare R2 / AWS S3) in
`backend/app/services/storage.py` before launch; nothing else needs to change.

### Signing in to the CMS (development)

Staff sign in with **email + password**, then a **6-digit code** sent by email.
No email service is connected yet, so in development every email (sign-in
codes, password links, new-Editor invites) is printed in the API's terminal:
look for `[DEV EMAIL]`.

Seeded accounts start without a password. To set one, open
`/admin/forgot-password`, enter the account's email, and open the reset link
from the API terminal.

---

## Key Principles & Quality Gates

1. **Feature Separation:** Bounded feature modules in `apps/web/src/features/` encapsulate domain queries, actions, components, and views.
2. **Server-Side Security:** Storage secret keys, database credentials, and session tokens remain strictly server-side.
3. **Storage Abstraction:** Media operations use the `@sandeshaya/media` adapter (`MediaAdapter` interface) ensuring cloud vendor independence.
4. **Type Safety:** TypeScript strict mode is enabled across all workspaces (`apps/web`, `packages/config`, `packages/media`).
5. **No Broken Views:** Graceful degradation for external services (weather, ads) ensures the public news portal remains available at all times.
