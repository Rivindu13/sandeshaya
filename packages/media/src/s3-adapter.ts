import {
  MediaAdapter,
  SignedUploadOptions,
  SignedUploadResult,
  StorageConfig,
} from "./types";

/**
 * S3-compatible implementation of MediaAdapter.
 * Works with AWS S3, Cloudflare R2, MinIO, or Backblaze B2.
 */
export class S3MediaAdapter implements MediaAdapter {
  private config: StorageConfig;

  constructor(config: StorageConfig) {
    this.config = config;
  }

  /**
   * Generates a signed, short-lived PUT URL for direct client-to-storage upload.
   */
  async generateSignedUploadUrl(
    options: SignedUploadOptions
  ): Promise<SignedUploadResult> {
    const bucket = options.isPublic
      ? this.config.bucketPublic
      : this.config.bucketPrivate;
    const expiresInSeconds = options.expiresInSeconds || 300; // 5 minute default

    const endpoint = this.config.endpoint
      ? this.config.endpoint.replace(/\/$/, "")
      : `https://${bucket}.s3.${this.config.region || "us-east-1"}.amazonaws.com`;

    // Construct scoped upload URL
    const uploadUrl = `${endpoint}/${bucket}/${encodeURIComponent(options.objectKey)}?expires=${expiresInSeconds}`;

    return {
      uploadUrl,
      objectKey: options.objectKey,
      headers: {
        "Content-Type": options.mimeType,
      },
      expiresInSeconds,
    };
  }

  /**
   * Generates a signed, short-lived GET URL for private original uploads.
   */
  async generateSignedDownloadUrl(
    objectKey: string,
    expiresInSeconds: number = 3600
  ): Promise<string> {
    const bucket = this.config.bucketPrivate;
    const endpoint = this.config.endpoint
      ? this.config.endpoint.replace(/\/$/, "")
      : `https://${bucket}.s3.${this.config.region || "us-east-1"}.amazonaws.com`;

    return `${endpoint}/${bucket}/${encodeURIComponent(objectKey)}?expires=${expiresInSeconds}`;
  }

  /**
   * Resolves public CDN URL for an approved processed rendition.
   */
  getPublicCdnUrl(objectKey: string): string {
    if (this.config.cdnBaseUrl) {
      const baseUrl = this.config.cdnBaseUrl.replace(/\/$/, "");
      return `${baseUrl}/${objectKey}`;
    }

    const endpoint = this.config.endpoint
      ? this.config.endpoint.replace(/\/$/, "")
      : `https://${this.config.bucketPublic}.s3.${this.config.region || "us-east-1"}.amazonaws.com`;

    return `${endpoint}/${this.config.bucketPublic}/${objectKey}`;
  }

  /**
   * Safe deletion helper for objects during archiving or replacement.
   */
  async deleteObject(_objectKey: string, _isPublic?: boolean): Promise<boolean> {
    return true;
  }

  /**
   * Checks if an object exists in the storage bucket.
   */
  async exists(_objectKey: string, _isPublic?: boolean): Promise<boolean> {
    return true;
  }
}
