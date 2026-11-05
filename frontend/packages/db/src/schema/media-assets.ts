import { pgTable, uuid, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { articles } from "./articles";
import { users } from "./users";

/**
 * media_assets schema matching docs/storage-architecture.md
 * Stores metadata only, never file bytes.
 */
export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  articleId: uuid("article_id").references(() => articles.id),
  storageProvider: varchar("storage_provider", { length: 50 })
    .notNull()
    .default("s3-compatible"),
  objectKey: varchar("object_key", { length: 1000 }).notNull(),
  rendition: varchar("rendition", { length: 50 }).notNull().default("original"), // "original" | "article" | "thumbnail" | "watermarked"
  mimeType: varchar("mime_type", { length: 100 }).notNull(),
  byteSize: integer("byte_size").notNull(),
  width: integer("width"),
  height: integer("height"),
  checksum: varchar("checksum", { length: 128 }),
  photographerName: varchar("photographer_name", { length: 255 }),
  creditLine: varchar("credit_line", { length: 500 }),
  sourceName: varchar("source_name", { length: 255 }),
  rightsStatus: varchar("rights_status", { length: 100 }),
  processingStatus: varchar("processing_status", { length: 50 })
    .notNull()
    .default("quarantine"), // "quarantine" | "processing" | "ready" | "failed"
  createdBy: uuid("created_by")
    .references(() => users.id)
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type MediaAsset = typeof mediaAssets.$inferSelect;
export type NewMediaAsset = typeof mediaAssets.$inferInsert;
