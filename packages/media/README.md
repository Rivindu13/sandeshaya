# Media package

Reserved for the provider-neutral cloud object-storage adapter, upload validation and media processing pipeline.

Suggested interface responsibilities:

- request a narrowly scoped upload URL
- store/read object metadata
- process images into approved renditions
- generate controlled public CDN URLs
- create watermarked downloads
- delete/archive media according to retention policy

Keep provider-specific SDK calls inside this package.
