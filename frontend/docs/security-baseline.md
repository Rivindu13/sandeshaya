# Security Baseline

This is the minimum baseline for implementation and launch; it is not a substitute for a security review.

## Identity and access

- Exactly three named CMS accounts for the pilot: one Admin and two Editors, unless the owner approves a change.
- Enforce role-based authorization on every protected server endpoint.
- Require MFA/verified login according to the approved authentication design; prefer MFA for Admin.
- Use a maintained authentication library/provider rather than custom password/session cryptography.
- Rate-limit login, OTP and password-reset endpoints.
- Use secure, HttpOnly, SameSite cookies and invalidate sessions on logout/password reset.

## Database

- PostgreSQL is private-network-only; no public database listener.
- Use a dedicated application DB role with only required privileges.
- Use a separate migration role for schema changes.
- Parameterize queries or use a safely configured ORM.
- Use reviewed, version-controlled migrations.
- Encrypt connections and enable provider encryption at rest.
- Define backups, point-in-time recovery where available, retention and restore tests.
- Never log passwords, OTPs, session tokens, connection strings or cloud secrets.

## Application

- Validate all inputs on the server.
- Sanitize rich article content and comments with an explicit allowlist.
- Apply CSRF protections where cookie-based authentication requires them.
- Apply output encoding and a suitable Content Security Policy.
- Restrict upload types, bytes, dimensions and processing time; decode/re-encode uploads.
- Keep production errors generic to the public and detailed diagnostics in protected logs.
- Add rate limits to comments, likes, views and search.
- Keep dependencies patched and run dependency/security checks in CI.

## Editorial integrity

- Use explicit article states and validated state transitions.
- Record audit events for approval, publication, lead-story changes, breaking-news changes, user changes and media changes.
- Do not allow Editors to approve their own content if Admin approval is the agreed policy.
- Preserve canonical URLs after publication; use redirects for deliberate URL changes.

## Release gates

- [ ] No open critical/high vulnerabilities
- [ ] Authorization tests pass for every role
- [ ] Secrets scan passes
- [ ] Dependency audit reviewed
- [ ] Backup restoration demonstrated
- [ ] Staging smoke tests pass
- [ ] Rollback procedure documented
