import {
  pgTable,
  uuid,
  text,
  integer,
  numeric,
  boolean,
  pgEnum,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { timestamps, createdAt, source, contentStatus } from "./_shared";
import { campaigns } from "./campaigns";
import { users } from "./users";
import { characters } from "./characters";
import type {
  ItemProperties,
  CustomItemProperties,
} from "@/lib/types/items";

export const itemType = pgEnum("item_type", [
  "weapon",
  "armor",
  "shield",
  "adventuring_gear",
  "tool",
  "potion",
  "scroll",
  "wand",
  "rod",
  "ring",
  "staff",
  "wondrous_item",
  "magic_item",
  "treasure",
]);

export const itemRarity = pgEnum("item_rarity", [
  "common",
  "uncommon",
  "rare",
  "very_rare",
  "legendary",
  "artifact",
]);

/**
 * Reusable item definition (SRD items are global; homebrew items set
 * `campaignId`). `properties` holds category-specific data (damage dice, AC,
 * weapon props, etc.). AI-generated items enter as `status: 'draft'`.
 */
export const itemTemplates = pgTable(
  "item_templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Null for global SRD items; set for homebrew scoped to a campaign. */
    campaignId: uuid("campaign_id").references(() => campaigns.id, {
      onDelete: "cascade",
    }),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    /** SRD identifier; null for homebrew. */
    slug: text("slug"),
    name: text("name").notNull(),
    type: itemType("type").notNull(),
    rarity: itemRarity("rarity"),
    requiresAttunement: boolean("requires_attunement").notNull().default(false),
    /** Value in copper pieces. */
    valueCp: integer("value_cp"),
    /** Weight in pounds. */
    weight: numeric("weight"),
    description: text("description"),
    properties: jsonb("properties").$type<ItemProperties>(),
    source: source("source").notNull().default("homebrew"),
    status: contentStatus("status").notNull().default("published"),
    ...createdAt,
  },
  (t) => [
    index("item_templates_campaign_id_idx").on(t.campaignId),
    index("item_templates_type_idx").on(t.type),
  ],
);

/**
 * A concrete item instance owned by a character (inventory). `customName` and
 * `customProperties` capture DM modifications on top of the base template.
 */
export const inventoryItems = pgTable(
  "inventory_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    itemTemplateId: uuid("item_template_id").references(
      () => itemTemplates.id,
      { onDelete: "set null" },
    ),
    quantity: integer("quantity").notNull().default(1),
    equipped: boolean("equipped").notNull().default(false),
    attuned: boolean("attuned").notNull().default(false),
    /** Overrides the template name, e.g. 'Sting', 'Staff of the Magi'. */
    customName: text("custom_name"),
    /** DM overrides on top of the base template. */
    customProperties: jsonb("custom_properties").$type<CustomItemProperties>(),
    notes: text("notes"),
    ...timestamps,
  },
  (t) => [
    index("inventory_items_character_id_idx").on(t.characterId),
    index("inventory_items_item_template_id_idx").on(t.itemTemplateId),
  ],
);
