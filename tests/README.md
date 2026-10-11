# Test strategy

Planned test layers:

- Unit: permissions, article-state transitions, slug/canonical URL behavior, validation.
- Integration: API/database, media-storage adapter, upload processing, authentication.
- End-to-end: editor draft → submit → admin approve → publish → public article.
- Security: role bypass, XSS, CSRF where applicable, upload validation, rate limits.
- Operational: backup restoration, deployment smoke test and rollback rehearsal.
