import { z } from "zod";

/**
 * Sandeshaya Environment Variable Schema
 * Validates critical infrastructure configuration at application startup.
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  APP_TIMEZONE: z.string().default("Asia/Colombo"),

  // PostgreSQL Application Database
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .default("postgresql://sandeshaya_app:replace_me@localhost:5432/sandeshaya"),

  // Object Storage configuration
  OBJECT_STORAGE_PROVIDER: z.string().default("s3-compatible"),
  OBJECT_STORAGE_REGION: z.string().optional().default("auto"),
  OBJECT_STORAGE_BUCKET_PRIVATE: z.string().optional().default("sandeshaya-private"),
  OBJECT_STORAGE_BUCKET_PUBLIC: z.string().optional().default("sandeshaya-public"),
  OBJECT_STORAGE_ENDPOINT: z.string().optional().default(""),
  OBJECT_STORAGE_ACCESS_KEY_ID: z.string().optional().default(""),
  OBJECT_STORAGE_SECRET_ACCESS_KEY: z.string().optional().default(""),

  // Media CDN Base URL for processed public renditions
  MEDIA_CDN_BASE_URL: z.string().optional().default(""),

  // Session & Authentication
  SESSION_SECRET: z
    .string()
    .min(16, "SESSION_SECRET should be at least 16 characters")
    .default("replace_with_a_long_random_secret_development_only"),
  OTP_PROVIDER: z.string().optional().default(""),
  OTP_API_KEY: z.string().optional().default(""),

  // External Services
  WEATHER_PROVIDER: z.string().optional().default("open-meteo"),
  WEATHER_API_KEY: z.string().optional().default(""),
});

export type Env = z.infer<typeof envSchema>;

let parsedEnv: Env | null = null;

/**
 * Validates and retrieves current environment configuration.
 * Throws a formatted error if required variables are missing or invalid.
 */
export function validateEnv(customEnv?: Record<string, string | undefined>): Env {
  const source = customEnv ?? process.env;
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const errorDetails = result.error.errors
      .map((err) => `  - ${err.path.join(".")}: ${err.message}`)
      .join("\n");
    throw new Error(
      `[Sandeshaya Config] Environment validation failed:\n${errorDetails}`
    );
  }

  parsedEnv = result.data;
  return parsedEnv;
}

/**
 * Retrieves the cached valid environment variables.
 * Automatically runs validation on first access.
 */
export function getEnv(): Env {
  if (!parsedEnv) {
    return validateEnv();
  }
  return parsedEnv;
}
