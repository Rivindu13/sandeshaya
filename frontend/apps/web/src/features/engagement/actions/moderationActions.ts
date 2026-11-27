"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSafeAction } from "@/lib/safe-action";
import { requirePermission } from "@/lib/auth";
import { apiFetch, userMessage } from "@/lib/api-client";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { ADMIN_ROUTES } from "@/constants/routes";
import type { CmsComment } from "../types";

/* Comment moderation (Admin, or Editors with "comments.moderate"). Each
 * decision is checked and audit-logged by the backend. */

async function call<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw new Error(userMessage(error));
  }
}

export const moderateComment = createSafeAction(
  z.object({ id: z.string().uuid(), action: z.enum(["approve", "reject"]) }),
  async ({ id, action }) => {
    const { token } = await requirePermission(EDITOR_PERMISSIONS.COMMENTS_MODERATE);
    const comment = await call(() =>
      apiFetch<CmsComment>(`/api/v1/cms/comments/${id}/moderate`, {
        method: "POST",
        token,
        json: { action },
      })
    );
    revalidatePath(ADMIN_ROUTES.COMMENTS);
    revalidatePath(`/article/${comment.articleSlug}`);
    return comment;
  }
);

export const deleteComment = createSafeAction(z.object({ id: z.string().uuid() }), async ({ id }) => {
  const { token } = await requirePermission(EDITOR_PERMISSIONS.COMMENTS_MODERATE);
  await call(() => apiFetch<void>(`/api/v1/cms/comments/${id}`, { method: "DELETE", token }));
  revalidatePath(ADMIN_ROUTES.COMMENTS);
  return { id };
});
