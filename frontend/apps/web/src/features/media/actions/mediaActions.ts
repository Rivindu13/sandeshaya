"use server";

import { z } from "zod";
import { createSafeAction } from "@/lib/safe-action";
import { requirePermission } from "@/lib/auth";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { mediaClient } from "@/lib/media-client";

const requestUploadUrlSchema = z.object({
  filename: z.string().min(1),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif"]),
  byteSize: z.number().max(10 * 1024 * 1024, "File size must not exceed 10MB"),
});

export const requestUploadUrl = createSafeAction(
  requestUploadUrlSchema,
  async ({ filename, mimeType }) => {
    // 1. Verify the Admin, or an Editor allowed to upload photos
    await requirePermission(EDITOR_PERMISSIONS.MEDIA_UPLOAD);

    // 2. Generate random, unpredictable object key server-side (security baseline)
    const ext = filename.split(".").pop() || "jpg";
    const objectKey = `uploads/${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${ext}`;

    // 3. Obtain signed PUT URL from storage adapter
    const result = await mediaClient.generateSignedUploadUrl({
      objectKey,
      mimeType,
      expiresInSeconds: 300,
      isPublic: false, // quarantine/private original
    });

    return {
      uploadUrl: result.uploadUrl,
      objectKey: result.objectKey,
      expiresInSeconds: result.expiresInSeconds,
    };
  }
);
