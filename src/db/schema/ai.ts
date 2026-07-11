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

export const aiInteractionKind = pgEnum("ai_interaction_kind", [
  "chat",
  "generation",
  "summarization",
  "rules_lookup",
  "tool_call",
]);

/**
 * An audit log of AI interactions. The deterministic engine remains the source of
 * truth; this records prompts, tool calls, and outputs for observability and evals.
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
    kind: aiInteractionKind("kind").notNull().default("chat"),
    model: text("model").notNull(),
    /** Versioned prompt identifier, e.g. "encounter-recap@3". */
    promptRef: text("prompt_ref"),
    /** Full request messages / tool definitions sent to the model. */
    request: jsonb("request").$type<Record<string, unknown>>(),
    /** Raw model response including any tool calls. */
    response: jsonb("response").$type<Record<string, unknown>>(),
    promptTokens: integer("prompt_tokens"),
    completionTokens: integer("completion_tokens"),
    /** Latency in milliseconds. */
    latencyMs: integer("latency_ms"),
    error: text("error"),
    ...createdAt,
  },
  (t) => [
    index("ai_interactions_campaign_id_idx").on(t.campaignId),
    index("ai_interactions_user_id_idx").on(t.userId),
  ],
);
