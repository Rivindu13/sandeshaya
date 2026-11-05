# Sandeshaya — Architecture Notes

## Proposed application style

Use a modular monolith for the pilot unless measured requirements justify separate services. Keep domain modules and provider integrations behind interfaces.

## Logical modules

- Identity and access control
- Editorial/CMS workflow
- Articles and categories
- Media processing and storage
- SEO and canonical URLs
- Breaking-news ticker
- Comments, likes and views
- Advertisements
- Weather
- Audit logging
- Operations, monitoring and backups

## Trust boundaries

1. Public browser
2. Admin/editor browser
3. Application server
4. PostgreSQL database
5. Private object storage
6. CDN/public media delivery
7. External providers (weather, email/SMS, analytics)

The database and private object storage must not be directly exposed to the public internet. All authorization decisions must be enforced server-side.

## Environment separation

Maintain separate resources and credentials for local development, staging and production. Production data must not be copied into development unless it has been explicitly sanitized and approved.

## Decisions to confirm

- Final framework/runtime versions
- Cloud provider and deployment region
- PostgreSQL hosting and recovery options
- Object-storage provider, bucket policy and CDN
- Authentication/OTP provider
- Logging/monitoring providers
- Data retention and privacy requirements
