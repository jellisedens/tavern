import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  pgEnum,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { timestamps, createdAt } from "./_shared";
import { campaigns } from "./campaigns";
import { sessions } from "./sessions";
import { users } from "./users";
import { characters } from "./characters";
import type {
  ParticipantCondition,
  TurnResources,
} from "@/lib/types/combat";

export const encounterType = pgEnum("encounter_type", [
  "combat",
  "social",
  "exploration",
  "puzzle",
  "trap",
]);

export const encounterStatus = pgEnum("encounter_status", [
  "planned",
  "active",
  "completed",
]);

/**
 * An encounter within a campaign. For combat, the live initiative order is the
 * set of `encounter_participants`; `round` and `turn_index` track whose turn it
 * is. All combat state is written only by the deterministic engine.
 */
export const encounters = pgTable(
  "encounters",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    /** Null for pre-planned encounters not yet tied to a session. */
    sessionId: uuid("session_id").references(() => sessions.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    type: encounterType("type").notNull().default("combat"),
    status: encounterStatus("status").notNull().default("planned"),
    description: text("description"),
    /** Current combat round (combat type only). */
    round: integer("round"),
    /** Index into the sorted participants for the active turn. */
    turnIndex: integer("turn_index"),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    ...timestamps,
  },
  (t) => [
    index("encounters_campaign_id_idx").on(t.campaignId),
    index("encounters_session_id_idx").on(t.sessionId),
  ],
);

/**
 * A combatant in an encounter: a character with its rolled initiative, resolved
 * turn order, live conditions, and per-turn action economy.
 */
export const encounterParticipants = pgTable(
  "encounter_participants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    encounterId: uuid("encounter_id")
      .notNull()
      .references(() => encounters.id, { onDelete: "cascade" }),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    initiative: integer("initiative"),
    /** DEX modifier, used for initiative tiebreaking. */
    initiativeModifier: integer("initiative_modifier").notNull().default(0),
    /** Overrides the character sheet's HP for this encounter, if set. */
    hpOverride: integer("hp_override"),
    conditions: jsonb("conditions")
      .$type<ParticipantCondition[]>()
      .notNull()
      .default([]),
    isActive: boolean("is_active").notNull().default(true),
    isSurprised: boolean("is_surprised").notNull().default(false),
    /** Resolved turn order (ascending). */
    sortOrder: integer("sort_order").notNull().default(0),
    turnResources: jsonb("turn_resources").$type<TurnResources>(),
    ...createdAt,
  },
  (t) => [
    index("encounter_participants_encounter_id_idx").on(t.encounterId),
    index("encounter_participants_sort_order_idx").on(
      t.encounterId,
      t.sortOrder,
    ),
  ],
);
