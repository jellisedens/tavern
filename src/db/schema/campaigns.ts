import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  pgEnum,
  index,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { timestamps, createdAt } from "./_shared";
import { users } from "./users";

export const campaignStatus = pgEnum("campaign_status", [
  "active",
  "paused",
  "completed",
]);

/**
 * A campaign. Ownership is expressed through membership: the creator is seeded
 * as a `campaign_members` row with role `dm` and `is_admin = true`. Root scope
 * for characters, sessions, encounters, world-building, and notes.
 */
export const campaigns = pgTable("campaigns", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description"),
  /** World description / flavor text. */
  setting: text("setting"),
  /** Game system; extensibility hook per ADR-005. */
  ruleset: text("ruleset").notNull().default("5e"),
  status: campaignStatus("status").notNull().default("active"),
  ...timestamps,
});

/**
 * Membership join: users who can access a campaign, with a role.
 */
export const campaignRole = pgEnum("campaign_role", [
  "dm",
  "player",
  "spectator",
]);

/**
 * A member's access to a campaign. `role` is the play role; `isAdmin` is an
 * orthogonal capability (a player or spectator may also be an admin) that can
 * reassign the single `dm`. At most one `dm` per campaign (zero is allowed —
 * an admin promotes a replacement when the DM is soft-deleted).
 */
export const campaignMembers = pgTable(
  "campaign_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: campaignRole("role").notNull().default("player"),
    isAdmin: boolean("is_admin").notNull().default(false),
    ...timestamps,
  },
  (t) => [
    index("campaign_members_campaign_id_idx").on(t.campaignId),
    index("campaign_members_user_id_idx").on(t.userId),
    unique("campaign_members_campaign_user_uq").on(t.campaignId, t.userId),
    // At most one DM per campaign.
    uniqueIndex("campaign_members_one_dm_per_campaign_idx")
      .on(t.campaignId)
      .where(sql`${t.role} = 'dm'`),
  ],
);

/** Role a person joins as when redeeming an invite (never `dm`). */
export const inviteRole = pgEnum("invite_role", ["player", "spectator"]);

/**
 * A share code that grants access to a campaign. Created by a DM; redeeming it
 * creates a `campaign_members` row with the invite's role.
 */
export const campaignInvites = pgTable(
  "campaign_invites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** Short, unique, shareable invite code. */
    code: text("code").notNull().unique(),
    role: inviteRole("role").notNull().default("player"),
    /** Null = unlimited redemptions. */
    usesRemaining: integer("uses_remaining"),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    ...createdAt,
  },
  (t) => [index("campaign_invites_campaign_id_idx").on(t.campaignId)],
);
