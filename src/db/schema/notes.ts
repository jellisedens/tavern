import {
  pgTable,
  uuid,
  text,
  boolean,
  pgEnum,
  vector,
  index,
} from "drizzle-orm/pg-core";
import { timestamps, contentStatus } from "./_shared";
import { campaigns } from "./campaigns";
import { users } from "./users";
import { sessions } from "./sessions";
import { characters } from "./characters";
import { encounters } from "./encounters";
import { locations, factions } from "./world-building";

export const noteType = pgEnum("note_type", [
  "session_log",
  "lore",
  "story_arc",
  "recap",
  "planning",
  "dm_secret",
]);

/**
 * Unified campaign note: session logs, lore, story arcs, recaps, planning, and
 * DM secrets are all rows here. A note may link to several entities at once via
 * the nullable FKs below. `dm_secret` notes are visible only to DM-role members.
 * Part of the RAG knowledge base via `embedding`.
 */
export const notes = pgTable(
  "notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    type: noteType("type").notNull().default("lore"),
    title: text("title"),
    content: text("content").notNull(),
    pinned: boolean("pinned").notNull().default(false),
    status: contentStatus("status").notNull().default("published"),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),

    // Entity links (nullable FKs) — a note can link to several at once.
    sessionId: uuid("session_id").references(() => sessions.id, {
      onDelete: "set null",
    }),
    characterId: uuid("character_id").references(() => characters.id, {
      onDelete: "set null",
    }),
    locationId: uuid("location_id").references(() => locations.id, {
      onDelete: "set null",
    }),
    factionId: uuid("faction_id").references(() => factions.id, {
      onDelete: "set null",
    }),
    encounterId: uuid("encounter_id").references(() => encounters.id, {
      onDelete: "set null",
    }),

    embedding: vector("embedding", { dimensions: 1536 }),
    ...timestamps,
  },
  (t) => [
    index("notes_campaign_id_idx").on(t.campaignId),
    index("notes_type_idx").on(t.type),
    index("notes_created_at_idx").on(t.createdAt),
  ],
);
