"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSafeAction } from "@/lib/safe-action";
import { requirePermission } from "@/lib/auth";
import { apiFetch, userMessage } from "@/lib/api-client";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { ADMIN_ROUTES } from "@/constants/routes";

/*
 * Uploading happens through the /api/media/upload route (files are too big
 * for a server action). This file holds the other media library actions.
 */

/** Delete a photo nobody uses. The backend refuses photos used in an article,
 * and Editors may only delete their own uploads. */
export const deleteMediaAsset = createSafeAction(
  z.object({ id: z.string().uuid() }),
  async ({ id }) => {
    const { token } = await requirePermission(EDITOR_PERMISSIONS.MEDIA_UPLOAD);
    try {
      await apiFetch<void>(`/api/v1/cms/media/${id}`, { method: "DELETE", token });
    } catch (error) {
      throw new Error(userMessage(error));
    }
    revalidatePath(ADMIN_ROUTES.MEDIA);
    return { id };
  }
);
