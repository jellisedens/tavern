/**
 * JSONB shape for `item_templates.properties`. Category-specific fields for an
 * item definition (damage dice, AC, weapon properties, etc.).
 */
export interface ItemProperties {
  /** Weapon damage, e.g. "1d8 slashing". */
  damage?: string;
  /** Versatile two-handed damage, e.g. "1d10". */
  versatileDamage?: string;
  /** Base or bonus AC for armor/shields. */
  armorClass?: number;
  /** Weapon property tags, e.g. ["finesse", "light", "thrown"]. */
  weaponProperties?: string[];
  /** Normal/long range in feet for ranged/thrown weapons. */
  range?: { normal: number; long?: number };
  /** Strength requirement for heavy armor. */
  strengthRequirement?: number;
  /** Whether the armor imposes disadvantage on Stealth. */
  stealthDisadvantage?: boolean;
  [key: string]: unknown;
}

/**
 * JSONB shape for `inventory_items.custom_properties` — DM overrides on top of
 * the base template.
 */
export type CustomItemProperties = Record<string, unknown>;
