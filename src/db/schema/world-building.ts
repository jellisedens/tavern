import {
  pgTable,
  uuid,
  text,
  pgEnum,
  vector,
  index,
} from "drizzle-orm/pg-core";
import { timestamps } from "./_shared";
import { contentStatus } from "./_shared";
import { campaigns } from "./campaigns";
import { characters } from "./characters";

export const locationKind = pgEnum("location_kind", [
  "continent",
  "region",
  "settlement",
  "district",
  "building",
  "dungeon",
  "landmark",
  "plane",
  "other",
]);

/**
 * A place in the campaign world. Self-referential `parentId` builds the
 * geographic hierarchy. `embedding` powers RAG over lore.
 */
export const locations = pgTable(
  "locations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    kind: locationKind("kind").notNull().default("settlement"),
    name: text("name").notNull(),
    description: text("description"),
    status: contentStatus("status").notNull().default("approved"),
    embedding: vector("embedding", { dimensions: 1536 }),
    ...timestamps,
  },
  (t) => [
    index("locations_campaign_id_idx").on(t.campaignId),
    index("locations_parent_id_idx").on(t.parentId),
  ],
);

/**
 * An organization, guild, cult, government, or other group.
 */
export const factions = pgTable(
  "factions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    /** Optional seat of power. */
    headquartersId: uuid("headquarters_id").references(() => locations.id, {
      onDelete: "set null",
    }),
    status: contentStatus("status").notNull().default("approved"),
    embedding: vector("embedding", { dimensions: 1536 }),
    ...timestamps,
  },
  (t) => [index("factions_campaign_id_idx").on(t.campaignId)],
);

export const factionRank = pgEnum("faction_rank", [
  "leader",
  "officer",
  "member",
  "initiate",
  "ally",
  "enemy",
]);

/**
 * Membership / relationship of a character to a faction.
 */
export const factionMembers = pgTable(
  "faction_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    factionId: uuid("faction_id")
      .notNull()
      .references(() => factions.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    rank: factionRank("rank").notNull().default("member"),
    notes: text("notes"),
    ...timestamps,
  },
  (t) => [
    index("faction_members_faction_id_idx").on(t.factionId),
    index("faction_members_character_id_idx").on(t.characterId),
  ],
);
