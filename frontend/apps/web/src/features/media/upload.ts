"use client";

import type { ActionResult } from "@/lib/safe-action";
import type { MediaAsset, MediaRendition } from "./types";

/**
 * Upload one photo from the browser. Sends it to our own /api/media/upload
 * route (the session cookie proves who you are), which hands it to the
 * backend to check, re-encode and store.
 */
export async function uploadImage(
  file: File,
  options: { creditLine?: string } = {}
): Promise<ActionResult<MediaAsset>> {
  const form = new FormData();
  form.append("file", file, file.name);
  if (options.creditLine) form.append("creditLine", options.creditLine);

  try {
    const response = await fetch("/api/media/upload", { method: "POST", body: form });
    const body = (await response.json().catch(() => null)) as ActionResult<MediaAsset> | null;
    if (response.ok && body?.success && body.data) return { success: true, data: body.data };
    return {
      success: false,
      error:
        body?.error ||
        (response.status === 401
          ? "Your session has ended. Please sign in again."
          : "The photo could not be uploaded. Please try again."),
    };
  } catch {
    return { success: false, error: "Network error while uploading. Please try again." };
  }
}

/** Website path of a stored photo ("uploads/<id>"), or null for anything else. */
export function mediaUrl(objectKey: string | null | undefined, rendition: MediaRendition = "article") {
  if (!objectKey?.startsWith("uploads/")) return null;
  const id = objectKey.slice("uploads/".length);
  return `/media/${id}/${rendition}.${rendition === "download" ? "jpg" : "webp"}`;
}
