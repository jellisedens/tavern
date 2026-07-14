import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  pgEnum,
  index,
  unique,
} from "drizzle-orm/pg-core";
import { timestamps, contentStatus } from "./_shared";
import { campaigns } from "./campaigns";
import { users } from "./users";

export const sessionStatus = pgEnum("session_status", [
  "planned",
  "active",
  "completed",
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
    status: sessionStatus("status").notNull().default("planned"),
    scheduledFor: timestamp("scheduled_for", { withTimezone: true }),
    startedAt: timestamp("started_at", { withTimezone: true }),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    /** AI-generated or manual recap. */
    summary: text("summary"),
    /** Approval state for an AI-generated recap (null for manual summaries). */
    summaryStatus: contentStatus("summary_status"),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    ...timestamps,
  },
  (t) => [
    index("sessions_campaign_id_idx").on(t.campaignId),
    unique("sessions_campaign_number_uq").on(t.campaignId, t.number),
  ],
);
