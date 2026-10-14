import { z } from "zod";

export interface ActionResult<TData> {
  success: boolean;
  data?: TData;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Higher-order utility to create type-safe Server Actions with Zod validation
 * and structured error handling, preventing thrown errors to client components.
 */
export function createSafeAction<TInput, TOutput>(
  schema: z.ZodSchema<TInput>,
  handler: (validatedInput: TInput) => Promise<TOutput>
) {
  return async (input: unknown): Promise<ActionResult<TOutput>> => {
    try {
      const parsed = schema.safeParse(input);

      if (!parsed.success) {
        return {
          success: false,
          error: "Validation failed. Please verify your input.",
          fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
        };
      }

      const result = await handler(parsed.data);
      return {
        success: true,
        data: result,
      };
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "An unexpected server error occurred";
      return {
        success: false,
        error: message,
      };
    }
  };
}
