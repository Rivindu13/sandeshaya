# Cloud Media Storage Architecture

## Recommendation

Use cloud object storage for image/file bytes and PostgreSQL for metadata. Keep the storage vendor behind an adapter so application code does not depend directly on a particular provider.

## Object classes

- `original-private`: raw editor uploads; private, not CDN-public.
- `processed-public`: validated, resized, optimized article images approved for publication.
- `watermarked-download`: download rendition with low-opacity Sandeshaya watermark.
- `thumbnails-public`: small renditions used in cards and lists.

These are logical classes. They may be separate buckets or prefixes depending on provider policy and access-control needs.

## Upload pipeline

1. Authenticated editor requests an upload.
2. Backend checks role, allowed file type, size limit and article context.
3. Backend issues a short-lived, narrowly scoped upload URL or accepts the upload itself.
4. Uploaded object is quarantined/private until validation.
5. A trusted worker decodes and re-encodes the image; reject malformed or unsupported files.
6. Generate responsive renditions and watermark rendition.
7. Store object keys, dimensions, MIME type, size, checksum, photographer credit, source/rights information and processing status in PostgreSQL.
8. Only approved renditions are delivered through the CDN.
9. On deletion/archive, apply a documented retention policy and remove orphaned objects safely.

## Security controls

- No cloud secret key in client-side code.
- No public read access to original uploads.
- Private buckets by default; narrowly scoped IAM/service roles.
- TLS in transit and provider-managed encryption at rest (or stronger approved configuration).
- Short expiry for signed URLs; restrict object key, operation, content type and size where supported.
- Validate actual file signatures, not just extensions or browser-provided MIME type.
- Rate-limit upload initiation and enforce per-user quotas.
- Avoid user-controlled object keys; generate unpredictable keys server-side.
- Record upload, processing, replacement and deletion actions in audit logs.
- Configure lifecycle, versioning and recovery according to cost and legal/operational requirements.
- Use CDN caching only for published public renditions; purge/invalidate when necessary.
- Do not treat watermarking as access control or copyright enforcement by itself.

## Database metadata (illustrative)

`media_assets` should contain metadata, not file bytes:

- `id`
- `article_id` (nullable until attached)
- `storage_provider`
- `object_key`
- `rendition` (`original`, `article`, `thumbnail`, `watermarked`)
- `mime_type`
- `byte_size`
- `width`, `height`
- `checksum`
- `photographer_name`
- `credit_line`
- `source_name`
- `rights_status`
- `processing_status`
- `created_by`
- `created_at`, `updated_at`

Keep original and rendition object keys private in the database. Generate public URLs through a controlled media service rather than trusting a URL supplied by the browser.

## Operational checklist

- [ ] Private bucket policy reviewed
- [ ] IAM permissions least-privilege
- [ ] Encryption and TLS enabled
- [ ] Upload size/type limits configured
- [ ] Signed URL expiry tested
- [ ] CDN only exposes approved renditions
- [ ] Lifecycle and deletion policy agreed
- [ ] Media recovery/restore tested
- [ ] Cloud cost alerts configured
