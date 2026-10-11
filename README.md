# Sandeshaya

Cloud-based digital news platform — initial repository scaffold.

> Status: foundation only. This repository is not yet a production-ready application.

## Project goals

- Mobile-first public news website.
- Admin + two editor accounts.
- Editorial workflow, article bylines and photographer credits.
- SEO-friendly article URLs and metadata.
- Breaking-news ticker, weather card, advertisements and reader engagement.
- Secure cloud media storage, image optimization and Sandeshaya watermarking.
- Auditable changes, backups, monitoring and controlled deployment.

## Proposed baseline

These are initial engineering choices, not client-approved vendor decisions:

- **Application:** Next.js + TypeScript (modular monolith)
- **Database:** PostgreSQL
- **Media storage:** private cloud object storage using an S3-compatible interface
- **Delivery:** CDN for approved/processed public media
- **Hosting:** cloud platform with separate development, staging and production environments

Keep the storage provider behind a small application interface so the provider can be changed without rewriting article logic.

## Repository structure

```text
sandeshaya/
├── apps/
│   └── web/                  # Next.js application (to be initialized)
├── docs/
│   ├── architecture.md       # High-level architecture and decisions
│   ├── security-baseline.md  # Security rules for development and launch
│   ├── storage-architecture.md
│   └── requirements-matrix.md
├── infra/
│   └── README.md             # Infrastructure/deployment notes
├── packages/
│   ├── config/               # Shared configuration (future)
│   ├── db/                   # Database schema and migrations (future)
│   └── media/                # Cloud-storage abstraction (future)
├── tests/
│   └── README.md             # Test strategy
├── .env.example
├── .gitignore
└── README.md
```

## Getting started

This is a planning scaffold. Initialize the application in `apps/web` after confirming the stack and cloud provider.

1. Install a current Node.js LTS release and Git.
2. Copy `.env.example` to a local-only environment file when application code is added.
3. Never commit real credentials, production data, OTPs, access tokens, or cloud keys.
4. Keep development, staging and production credentials and resources separate.

## Cloud media-storage rules

1. Store media **objects** in object storage; store only metadata and object keys in PostgreSQL.
2. Keep original uploads private. Do not expose original-file bucket paths publicly.
3. Validate uploads server-side, inspect file signatures, limit size/dimensions, and decode/re-encode images.
4. Generate optimized renditions (for example WebP/AVIF thumbnails and article images) and a watermarked download rendition.
5. Serve approved public renditions through a CDN; use short-lived signed URLs for private/admin-only objects.
6. Never put cloud secret keys in browser code. Browser uploads, if used, must use narrowly scoped, short-lived signed upload URLs issued by the backend.
7. Configure encryption at rest, TLS, least-privilege IAM, lifecycle/retention rules, access logging where available, and backups/versioning appropriate to the provider.
8. Treat database backups and media backups as separate responsibilities; test restoration of both.

See [Cloud storage architecture](docs/storage-architecture.md).

## Development quality gates

Before merging a feature:

- Requirements and acceptance criteria are documented.
- Server-side validation and authorization are implemented.
- Tests cover expected behavior and important failure cases.
- Linting, type checking, tests and production build pass.
- No secrets or real reader/editor data are committed.
- Database changes use reviewed migrations.
- Relevant documentation is updated.

## Initial milestones

1. Confirm stack, cloud provider, repository access and hosting.
2. Finalize requirements matrix and architecture.
3. Establish app, database migrations and environment configuration.
4. Implement authentication and role-based access control.
5. Implement article workflow and media pipeline.
6. Build public pages and SEO.
7. Add engagement, weather and ads.
8. Run security, performance, restore and user-acceptance tests.
9. Deploy through staging to production with rollback readiness.

## License

Not yet specified. Confirm ownership and license terms with the project owner before publishing this repository publicly.
