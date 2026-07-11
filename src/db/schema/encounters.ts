import {
  pgTable,
  uuid,
  text,
  pgEnum,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { timestamps } from "./_shared";
import { campaigns } from "./campaigns";
import { sessions } from "./sessions";
import type { CombatState } from "@/lib/types/combat";

export const encounterStatus = pgEnum("encounter_status", [
  "planned",
  "active",
  "completed",
  "abandoned",
]);

/**
 * A combat (or set-piece) encounter. The live initiative order and combatant
 * state are held in the typed `combatState` JSONB column, written only by the
 * deterministic engine.
 */
export const encounters = pgTable(
  "encounters",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    /** Optional link to the session where this encounter was run. */
    sessionId: uuid("session_id").references(() => sessions.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    description: text("description"),
    status: encounterStatus("status").notNull().default("planned"),
    combatState: jsonb("combat_state").$type<CombatState>(),
    ...timestamps,
  },
  (t) => [
    index("encounters_campaign_id_idx").on(t.campaignId),
    index("encounters_session_id_idx").on(t.sessionId),
  ],
);
