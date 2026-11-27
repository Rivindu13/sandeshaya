"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSafeAction } from "@/lib/safe-action";
import { requirePermission } from "@/lib/auth";
import { apiFetch, userMessage } from "@/lib/api-client";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { ADMIN_ROUTES } from "@/constants/routes";
import type { CmsTickerItem } from "../types";

/*
 * Ticker manager actions (Admin, or Editors with "ticker.manage"). The
 * backend checks the same permission, validates links and logs every change.
 */

// One of our articles, or a full https:// address (same rule as the backend).
const linkField = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === "" || /^\/article\/[a-z0-9]+(-[a-z0-9]+)*$/.test(v) || /^https:\/\/\S+$/i.test(v),
    "Use one of our article links (/article/...) or a full https:// address"
  );

async function call<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw new Error(userMessage(error));
  }
}

function refresh() {
  revalidatePath(ADMIN_ROUTES.TICKER);
  revalidatePath("/", "layout"); // the public ticker
}

export const createTickerItem = createSafeAction(
  z.object({
    text: z.string().trim().min(5, "The alert must be at least 5 characters").max(280),
    linkUrl: linkField.optional(),
    priority: z.union([z.literal(0), z.literal(1), z.literal(2)]).default(0),
    /** Hours until it stops showing by itself; empty = no end time. */
    expiresInHours: z.number().positive().max(24 * 30).optional(),
  }),
  async ({ text, linkUrl, priority, expiresInHours }) => {
    const { token } = await requirePermission(EDITOR_PERMISSIONS.TICKER_MANAGE);
    const expiresAt = expiresInHours
      ? new Date(Date.now() + expiresInHours * 3600_000).toISOString()
      : null;
    const item = await call(() =>
      apiFetch<CmsTickerItem>("/api/v1/cms/ticker", {
        method: "POST",
        token,
        json: { text, linkUrl: linkUrl || null, priority, expiresAt },
      })
    );
    refresh();
    return item;
  }
);

/** Pause or resume an alert. */
export const setTickerItemActive = createSafeAction(
  z.object({ id: z.string().uuid(), isActive: z.boolean() }),
  async ({ id, isActive }) => {
    const { token } = await requirePermission(EDITOR_PERMISSIONS.TICKER_MANAGE);
    const item = await call(() =>
      apiFetch<CmsTickerItem>(`/api/v1/cms/ticker/${id}`, {
        method: "PATCH",
        token,
        json: { isActive },
      })
    );
    refresh();
    return item;
  }
);

export const deleteTickerItem = createSafeAction(z.object({ id: z.string().uuid() }), async ({ id }) => {
  const { token } = await requirePermission(EDITOR_PERMISSIONS.TICKER_MANAGE);
  await call(() => apiFetch<void>(`/api/v1/cms/ticker/${id}`, { method: "DELETE", token }));
  refresh();
  return { id };
});
