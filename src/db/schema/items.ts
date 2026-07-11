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
import { characters } from "./characters";

export const itemCategory = pgEnum("item_category", [
  "weapon",
  "armor",
  "shield",
  "potion",
  "scroll",
  "ring",
  "rod",
  "staff",
  "wand",
  "wondrous_item",
  "gear",
  "tool",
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
 * Reusable item definition (SRD items are global; campaign-created items set
 * `campaignId`). `properties` holds category-specific data (damage dice, AC, etc.).
 */
export const itemTemplates = pgTable(
  "item_templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Null for global SRD items; set for homebrew scoped to a campaign. */
    campaignId: uuid("campaign_id").references(() => campaigns.id, {
      onDelete: "cascade",
    }),
    slug: text("slug"),
    name: text("name").notNull(),
    category: itemCategory("category").notNull(),
    rarity: itemRarity("rarity").notNull().default("common"),
    requiresAttunement: boolean("requires_attunement").notNull().default(false),
    /** Value in copper pieces. */
    valueCp: integer("value_cp"),
    /** Weight in pounds. */
    weight: integer("weight"),
    description: text("description"),
    properties: jsonb("properties").$type<Record<string, unknown>>(),
    ...createdAt,
  },
  (t) => [index("item_templates_campaign_id_idx").on(t.campaignId)],
);

/**
 * A concrete item instance owned by a character (inventory).
 */
export const inventoryItems = pgTable(
  "inventory_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    characterId: uuid("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    templateId: uuid("template_id").references(() => itemTemplates.id, {
      onDelete: "set null",
    }),
    /** Overrides template name for one-off / renamed items. */
    name: text("name"),
    quantity: integer("quantity").notNull().default(1),
    equipped: boolean("equipped").notNull().default(false),
    attuned: boolean("attuned").notNull().default(false),
    notes: text("notes"),
    ...timestamps,
  },
  (t) => [
    index("inventory_items_character_id_idx").on(t.characterId),
    index("inventory_items_template_id_idx").on(t.templateId),
  ],
);
