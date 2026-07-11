import { pgEnum, timestamp } from "drizzle-orm/pg-core";

/**
 * Lifecycle status for any AI-generated content. New AI rows enter as `draft`
 * and require DM approval before becoming `approved`.
 */
export const contentStatus = pgEnum("content_status", [
  "draft",
  "approved",
  "archived",
]);

/** Spread into a table that only needs a creation timestamp. */
export const createdAt = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
};

/** Spread into a mutable table that needs both timestamps. */
export const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
};
