import { pgEnum, timestamp } from "drizzle-orm/pg-core";

/**
 * Lifecycle status for any content the DM (or AI) authors. AI-generated rows
 * enter as `draft` and require DM approval before becoming `approved`.
 */
export const contentStatus = pgEnum("content_status", ["draft", "approved"]);

/**
 * Origin of a piece of content. Applied to entities that can come from multiple
 * sources (characters, item templates, classes, spells). Reference content
 * (classes/spells) only uses `srd` / `homebrew`.
 */
export const source = pgEnum("source", ["srd", "homebrew", "ai_generated"]);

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
