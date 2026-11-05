"use server";

import { z } from "zod";
import { createSafeAction } from "@/lib/safe-action";

const createTickerSchema = z.object({
  text: z.string().min(5),
  linkUrl: z.string().url().optional().or(z.literal("")),
  priority: z.number().int().default(0),
});

export const createTickerItem = createSafeAction(createTickerSchema, async (data) => {
  return {
    id: "tick-" + Date.now(),
    ...data,
    isActive: true,
    createdAt: new Date().toISOString(),
  };
});
