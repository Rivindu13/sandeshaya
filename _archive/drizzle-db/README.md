# Database package

Reserved for PostgreSQL schema, migrations, seed scripts and database access configuration.

Rules:

- Use migrations for schema changes.
- Separate application and migration credentials.
- Never commit production data or secrets.
- Use synthetic data in local development.
