import {
  pgTable,
  uuid,
  text,
  pgEnum,
  vector,
  index,
} from "drizzle-orm/pg-core";
import { timestamps, contentStatus } from "./_shared";
import { campaigns } from "./campaigns";
import { users } from "./users";

export const noteCategory = pgEnum("note_category", [
  "lore",
  "plot",
  "npc",
  "location",
  "quest",
  "recap",
  "rules",
  "misc",
]);

/**
 * A free-form campaign note. Part of the RAG knowledge base via `embedding`.
 * The optional `entityType` / `entityId` pair loosely links a note to any row.
 */
export const notes = pgTable(
  "notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    authorId: uuid("author_id").references(() => users.id, {
      onDelete: "set null",
    }),
    category: noteCategory("category").notNull().default("misc"),
    title: text("title"),
    body: text("body").notNull(),
    /** Loose polymorphic link, e.g. "character" / "location". */
    entityType: text("entity_type"),
    entityId: uuid("entity_id"),
    status: contentStatus("status").notNull().default("approved"),
    embedding: vector("embedding", { dimensions: 1536 }),
    ...timestamps,
  },
  (t) => [
    index("notes_campaign_id_idx").on(t.campaignId),
    index("notes_entity_idx").on(t.entityType, t.entityId),
  ],
);
