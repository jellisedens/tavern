import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";
import { timestamps } from "./_shared";
import { campaigns } from "./campaigns";

export const sessionStatus = pgEnum("session_status", [
  "scheduled",
  "in_progress",
  "completed",
  "cancelled",
]);

/**
 * A play session (a single game night) within a campaign. Distinct from the
 * NextAuth auth-session table in users.ts.
 */
export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    /** Monotonic session number within the campaign. */
    number: integer("number").notNull(),
    title: text("title"),
    status: sessionStatus("status").notNull().default("scheduled"),
    scheduledFor: timestamp("scheduled_for", { withTimezone: true }),
    startedAt: timestamp("started_at", { withTimezone: true }),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    /** DM prep notes and post-session recap. */
    summary: text("summary"),
    ...timestamps,
  },
  (t) => [index("sessions_campaign_id_idx").on(t.campaignId)],
);
