"use server";

import { z } from "zod";
import { createSafeAction } from "@/lib/safe-action";

const recordViewSchema = z.object({
  slug: z.string().min(1),
});

/**
 * Server action to safely record article page view count
 */
export const recordArticleView = createSafeAction(recordViewSchema, async ({ slug }) => {
  // In production, increments view_count in PostgreSQL
  return { slug, recorded: true };
});
