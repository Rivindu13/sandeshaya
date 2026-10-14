import { createMediaAdapter, MediaAdapter } from "@sandeshaya/media";

let mediaAdapterInstance: MediaAdapter | null = null;

/**
 * Server-only storage adapter singleton.
 * Configured from provider-neutral environment variables.
 */
export function getMediaClient(): MediaAdapter {
  if (!mediaAdapterInstance) {
    mediaAdapterInstance = createMediaAdapter({
      provider: process.env.OBJECT_STORAGE_PROVIDER || "s3-compatible",
      endpoint: process.env.OBJECT_STORAGE_ENDPOINT,
      region: process.env.OBJECT_STORAGE_REGION || "auto",
      bucketPrivate: process.env.OBJECT_STORAGE_BUCKET_PRIVATE || "sandeshaya-private",
      bucketPublic: process.env.OBJECT_STORAGE_BUCKET_PUBLIC || "sandeshaya-public",
      accessKeyId: process.env.OBJECT_STORAGE_ACCESS_KEY_ID,
      secretAccessKey: process.env.OBJECT_STORAGE_SECRET_ACCESS_KEY,
      cdnBaseUrl: process.env.MEDIA_CDN_BASE_URL,
    });
  }
  return mediaAdapterInstance;
}

export const mediaClient = getMediaClient();
