import {
  pgTable,
  uuid,
  text,
  integer,
  pgEnum,
  jsonb,
  vector,
  index,
  unique,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { timestamps, createdAt, contentStatus } from "./_shared";
import { campaigns } from "./campaigns";
import { users } from "./users";
import { characters } from "./characters";
import type { LocationMetadata } from "@/lib/types/world";

export const locationType = pgEnum("location_type", [
  "world",
  "plane",
  "continent",
  "region",
  "settlement",
  "district",
  "building",
  "room",
  "landmark",
  "dungeon",
  "wilderness",
  "other",
]);

/**
 * A place in the campaign world. Self-referential `parentId` builds the
 * geographic hierarchy (nest as deep or shallow as the world requires).
 * `embedding` powers RAG over lore.
 */
export const locations = pgTable(
  "locations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id").references((): AnyPgColumn => locations.id, {
      onDelete: "set null",
    }),
    type: locationType("type").notNull().default("settlement"),
    name: text("name").notNull(),
    description: text("description"),
    /** Freeform tags for filtering. */
    tags: text("tags").array(),
    /** Type-varying reference fields (population, climate, government, etc.). */
    metadata: jsonb("metadata").$type<LocationMetadata>(),
    status: contentStatus("status").notNull().default("published"),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    embedding: vector("embedding", { dimensions: 1536 }),
    ...timestamps,
  },
  (t) => [
    index("locations_campaign_id_idx").on(t.campaignId),
    index("locations_parent_id_idx").on(t.parentId),
    index("locations_type_idx").on(t.type),
  ],
);

export const factionType = pgEnum("faction_type", [
  "guild",
  "religious_order",
  "government",
  "military",
  "criminal",
  "noble_house",
  "other",
]);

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
    type: factionType("type").notNull().default("other"),
    description: text("description"),
    goals: text("goals"),
    alignment: text("alignment"),
    /** Optional seat of power. */
    headquartersId: uuid("headquarters_id").references(() => locations.id, {
      onDelete: "set null",
    }),
    status: contentStatus("status").notNull().default("published"),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    embedding: vector("embedding", { dimensions: 1536 }),
    ...timestamps,
  },
  (t) => [index("factions_campaign_id_idx").on(t.campaignId)],
);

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
    /** e.g. leader, lieutenant, member, ally, enemy. */
    role: text("role"),
    /** Faction-specific rank title. */
    rank: text("rank"),
    /** Player reputation score with the faction. */
    reputation: integer("reputation"),
    ...createdAt,
  },
  (t) => [
    index("faction_members_faction_id_idx").on(t.factionId),
    index("faction_members_character_id_idx").on(t.characterId),
    unique("faction_members_faction_character_uq").on(
      t.factionId,
      t.characterId,
    ),
  ],
);
