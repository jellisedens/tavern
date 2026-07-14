import {
  pgTable,
  uuid,
  text,
  integer,
  pgEnum,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { createdAt } from "./_shared";
import { campaigns } from "./campaigns";
import { users } from "./users";

/** Which product feature drove the interaction. */
export const aiFeature = pgEnum("ai_feature", [
  "npc_generation",
  "rules_qa",
  "session_recap",
  "encounter_building",
  "lore_query",
]);

export const aiFeedback = pgEnum("ai_feedback", ["thumbs_up", "thumbs_down"]);

/**
 * An audit log of AI interactions. The deterministic engine remains the source
 * of truth; this records prompts, tool calls, and outputs for observability and
 * evals. Scaffolded in Phase 0, populated in Phase 3.
 */
export const aiInteractions = pgTable(
  "ai_interactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id").references(() => campaigns.id, {
      onDelete: "cascade",
    }),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    feature: aiFeature("feature").notNull(),
    prompt: text("prompt").notNull(),
    /** Tools invoked during this interaction. */
    toolCalls: jsonb("tool_calls").$type<Record<string, unknown>>(),
    response: text("response"),
    model: text("model").notNull(),
    tokensInput: integer("tokens_input"),
    tokensOutput: integer("tokens_output"),
    /** Latency in milliseconds. */
    latencyMs: integer("latency_ms"),
    feedback: aiFeedback("feedback"),
    ...createdAt,
  },
  (t) => [
    index("ai_interactions_campaign_id_idx").on(t.campaignId),
    index("ai_interactions_feature_idx").on(t.feature),
    index("ai_interactions_created_at_idx").on(t.createdAt),
  ],
);
