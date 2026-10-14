/**
 * Rendition types supported by the Sandeshaya image pipeline
 * (Matches storage-architecture.md)
 */
export type MediaRendition = "original" | "article" | "thumbnail" | "watermarked";

export interface StorageConfig {
  provider: string; // e.g., "s3-compatible", "cloudflare-r2", "aws-s3"
  endpoint?: string;
  region?: string;
  bucketPrivate: string;
  bucketPublic: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  cdnBaseUrl?: string;
}

export interface SignedUploadOptions {
  objectKey: string;
  mimeType: string;
  maxSizeBytes?: number;
  expiresInSeconds?: number;
  isPublic?: boolean;
}

export interface SignedUploadResult {
  uploadUrl: string;
  objectKey: string;
  headers?: Record<string, string>;
  expiresInSeconds: number;
}

/**
 * Storage provider abstraction interface.
 * Implemented per vendor (S3, Cloudflare R2, MinIO) so application
 * and editorial logic remain completely decoupled from specific cloud vendors.
 */
export interface MediaAdapter {
  generateSignedUploadUrl(options: SignedUploadOptions): Promise<SignedUploadResult>;
  generateSignedDownloadUrl(
    objectKey: string,
    expiresInSeconds?: number
  ): Promise<string>;
  getPublicCdnUrl(objectKey: string): string;
  deleteObject(objectKey: string, isPublic?: boolean): Promise<boolean>;
  exists(objectKey: string, isPublic?: boolean): Promise<boolean>;
}
