import { S3MediaAdapter } from "./s3-adapter";
import { MediaAdapter, StorageConfig } from "./types";

export * from "./types";
export * from "./s3-adapter";

/**
 * Creates and returns the appropriate MediaAdapter for the specified configuration.
 */
export function createMediaAdapter(config: StorageConfig): MediaAdapter {
  return new S3MediaAdapter(config);
}
