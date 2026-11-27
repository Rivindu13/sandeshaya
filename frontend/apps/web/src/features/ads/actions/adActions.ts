"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSafeAction } from "@/lib/safe-action";
import { requirePermission } from "@/lib/auth";
import { apiFetch, userMessage } from "@/lib/api-client";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { ADMIN_ROUTES } from "@/constants/routes";
import type { CmsAd } from "../types";

/* Ad Manager actions (Admin, or Editors with "ads.manage"). The backend
 * validates links and banners and audit-logs every change. */

const slotField = z.enum([
  "header", "sidebar", "sidebar-tall", "category-leaderboard", "in-feed", "footer", "popup",
]);
const httpsUrl = z.string().trim().regex(/^https:\/\/\S+$/i, "Use a full https:// address");

async function call<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw new Error(userMessage(error));
  }
}

function refresh() {
  revalidatePath(ADMIN_ROUTES.ADS);
  revalidatePath("/", "layout");
}

export const saveAdCampaign = createSafeAction(
  z
    .object({
      slot: slotField,
      title: z.string().trim().min(2, "Please give the campaign a name").max(150),
      destinationUrl: z
        .string()
        .trim()
        .regex(/^(https:\/\/\S+|\/article\/[a-z0-9-]+)$/i, "The ad link must be a full https:// address"),
      imageObjectKey: z.string().regex(/^uploads\/[^/\\]+$/).nullable().optional(),
      imageUrl: httpsUrl.nullable().optional().or(z.literal("")),
      isActive: z.boolean(),
      startsAt: z.string().datetime().nullable().optional(),
      endsAt: z.string().datetime().nullable().optional(),
    })
    .refine((v) => v.imageObjectKey || v.imageUrl, {
      message: "Please upload a banner or paste its https:// address",
      path: ["imageUrl"],
    })
    .refine((v) => !v.startsAt || !v.endsAt || v.endsAt > v.startsAt, {
      message: "The end date must be after the start date",
      path: ["endsAt"],
    }),
  async ({ slot, ...campaign }) => {
    const { token } = await requirePermission(EDITOR_PERMISSIONS.ADS_MANAGE);
    const ad = await call(() =>
      apiFetch<CmsAd>(`/api/v1/cms/ads/${slot}`, {
        method: "PUT",
        token,
        json: {
          ...campaign,
          imageObjectKey: campaign.imageObjectKey || null,
          imageUrl: campaign.imageObjectKey ? null : campaign.imageUrl || null,
        },
      })
    );
    refresh();
    return ad;
  }
);

export const setAdActive = createSafeAction(
  z.object({ slot: slotField, isActive: z.boolean() }),
  async ({ slot, isActive }) => {
    const { token } = await requirePermission(EDITOR_PERMISSIONS.ADS_MANAGE);
    const ad = await call(() =>
      apiFetch<CmsAd>(`/api/v1/cms/ads/${slot}`, { method: "PATCH", token, json: { isActive } })
    );
    refresh();
    return ad;
  }
);

export const removeAdCampaign = createSafeAction(z.object({ slot: slotField }), async ({ slot }) => {
  const { token } = await requirePermission(EDITOR_PERMISSIONS.ADS_MANAGE);
  await call(() => apiFetch<void>(`/api/v1/cms/ads/${slot}`, { method: "DELETE", token }));
  refresh();
  return { slot };
});
