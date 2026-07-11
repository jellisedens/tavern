import {
  pgTable,
  uuid,
  text,
  integer,
  pgEnum,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { timestamps } from "./_shared";
import { campaigns } from "./campaigns";
import { users } from "./users";
import type { CharacterSheet } from "@/lib/types/character-sheet";

export const characterKind = pgEnum("character_kind", ["pc", "npc", "monster"]);

export const creatureSize = pgEnum("creature_size", [
  "tiny",
  "small",
  "medium",
  "large",
  "huge",
  "gargantuan",
]);

/**
 * A player character, NPC, or monster instance within a campaign. The engine-owned
 * numeric state lives in the typed `sheet` JSONB column.
 */
export const characters = pgTable(
  "characters",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    /** Set when a PC is controlled by a specific user. */
    controllerId: uuid("controller_id").references(() => users.id, {
      onDelete: "set null",
    }),
    kind: characterKind("kind").notNull().default("npc"),
    name: text("name").notNull(),
    race: text("race"),
    /** Character classes as free text for now, e.g. "Fighter 3 / Rogue 2". */
    classLine: text("class_line"),
    level: integer("level").notNull().default(1),
    size: creatureSize("size").notNull().default("medium"),
    alignment: text("alignment"),
    sheet: jsonb("sheet").$type<CharacterSheet>().notNull(),
    biography: text("biography"),
    ...timestamps,
  },
  (t) => [
    index("characters_campaign_id_idx").on(t.campaignId),
    index("characters_controller_id_idx").on(t.controllerId),
  ],
);
