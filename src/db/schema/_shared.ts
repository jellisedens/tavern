import { pgEnum, timestamp } from "drizzle-orm/pg-core";

/**
 * Visibility state for any content the DM (or AI) authors. Content auto-publishes
 * (`published`); the creator may set a row to `draft` to hide it from the world
 * map, encounters, and RAG/embedding search until they choose to publish. There
 * is no mandatory approval gate (ADR-009 retired).
 */
export const contentStatus = pgEnum("content_status", ["draft", "published"]);

/** Creature size categories, shared by `characters` and `monster_templates`. */
export const creatureSize = pgEnum("creature_size", [
  "tiny",
  "small",
  "medium",
  "large",
  "huge",
  "gargantuan",
]);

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
