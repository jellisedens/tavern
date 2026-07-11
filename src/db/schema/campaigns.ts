import { pgTable, uuid, text, pgEnum, index } from "drizzle-orm/pg-core";
import { timestamps } from "./_shared";
import { users } from "./users";

export const campaignStatus = pgEnum("campaign_status", [
  "planning",
  "active",
  "paused",
  "completed",
  "archived",
]);

/**
 * A campaign owned by a DM. Root scope for characters, sessions, encounters,
 * world-building, and notes.
 */
export const campaigns = pgTable(
  "campaigns",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    status: campaignStatus("status").notNull().default("planning"),
    ...timestamps,
  },
  (t) => [index("campaigns_owner_id_idx").on(t.ownerId)],
);

/**
 * Membership join: users who can access a campaign, with a role.
 */
export const campaignRole = pgEnum("campaign_role", ["dm", "player", "viewer"]);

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
    ...timestamps,
  },
  (t) => [
    index("campaign_members_campaign_id_idx").on(t.campaignId),
    index("campaign_members_user_id_idx").on(t.userId),
  ],
);
