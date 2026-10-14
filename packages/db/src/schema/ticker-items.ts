import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const tickerItems = pgTable("ticker_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  text: text("text").notNull(),
  linkUrl: varchar("link_url", { length: 500 }),
  priority: integer("priority").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdBy: uuid("created_by")
    .references(() => users.id)
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type TickerItem = typeof tickerItems.$inferSelect;
export type NewTickerItem = typeof tickerItems.$inferInsert;
