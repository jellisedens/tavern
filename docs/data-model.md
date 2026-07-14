# Data Model — Tavern
 
## Design principles
 
**Creature unification.** PCs, NPCs, and campaign monster **instances** share a single
`characters` table with a `type` discriminator. Combat tracker, inventory, and encounter logic
all work the same regardless of creature type. Generic SRD monster stat blocks live separately in
`monster_templates` (read-only reference) so campaign activity can only ever attach to instances.
 
**Templates vs. instances.** SRD content (monsters, items, spells) lives as templates. When a
DM uses one, the system creates an instance. Templates are shared reference data; instances
are campaign-specific and mutable.
 
**Typed JSONB for ruleset flexibility.** Universal fields that every TTRPG shares (name, HP, AC,
level) are database columns — fast to query, sort, and filter. System-specific fields (ability
scores, saving throws, skills, spell slots) are JSONB validated by TypeScript interfaces
derived from the campaign's ruleset. Adding a new game system means new TS interfaces and
validation, not new migrations. (See ADR-005.)
 
**Self-referencing hierarchy for geography.** Locations use a single table with `parent_id`
rather than rigid World → Continent → Area → Location tables. DMs nest as deep or shallow as
their world requires.
 
**Unified notes.** Session logs, lore entries, story arcs, and DM secrets are all rows in one
`notes` table with a `type` field and optional links to related entities.
 
**Visibility, not approval.** Content carries a `status: draft | published` that defaults to
`published` (auto-publish). A creator may set `draft` to hide a row — excluded from the world
map, encounters, and RAG/embedding search — until they publish it. There is no mandatory DM
approval gate, and AI-generated content is not forced to start as `draft`. (See ADR-009, retired.)
 
---
 
## Entity reference
 
### Users and access
 
#### `users`
| Column       | Type      | Notes                                      |
|--------------|-----------|---------------------------------------------|
| id           | UUID PK   |                                             |
| email        | text      | unique, from auth provider                  |
| display_name | text      |                                             |
| avatar_url   | text?     |                                             |
| deleted_at   | timestamp?| soft-delete marker; users are never hard-deleted so memberships/authored content persist and the account can be reinstated |
| created_at   | timestamp | default now()                               |
| updated_at   | timestamp |                                             |
 
#### `campaigns`
| Column      | Type      | Notes                                        |
|-------------|-----------|-----------------------------------------------|
| id          | UUID PK   |                                               |
| name        | text      |                                               |
| description | text?     |                                               |
| setting     | text?     | world description / flavor text               |
| ruleset     | text      | default '5e' — extensibility per ADR-005      |
| status      | enum      | active · paused · completed                   |
| created_at  | timestamp |                                               |
| updated_at  | timestamp |                                               |

There is no `owner_id`. Ownership is expressed through membership: the creator is seeded as a
`campaign_members` row with role `dm` and `is_admin = true` (see below).
 
#### `campaign_members`
| Column      | Type         | Notes                                    |
|-------------|--------------|-------------------------------------------|
| id          | UUID PK      |                                           |
| campaign_id | FK campaigns |                                           |
| user_id     | FK users     |                                           |
| role        | enum         | dm · player · spectator                   |
| is_admin    | boolean      | default false; orthogonal — a player/spectator may also be admin |
| joined_at   | timestamp    |                                           |
 
Unique constraint on (campaign_id, user_id). Partial-unique on (campaign_id) where role = 'dm':
**at most one DM per campaign** (zero allowed — when the sole DM is soft-deleted, an admin
promotes a replacement). `is_admin` grants elevated access including reassigning the DM; only
the single `dm` sees `dm_secret` notes.
 
#### `campaign_invites`
| Column      | Type         | Notes                                    |
|-------------|--------------|-------------------------------------------|
| id          | UUID PK      |                                           |
| campaign_id | FK campaigns |                                           |
| created_by  | FK users     | must be DM of this campaign               |
| code        | text         | unique, short invite code                 |
| role        | enum         | player · spectator (what they join as)    |
| uses_remaining | int?      | null = unlimited                          |
| expires_at  | timestamp?   |                                           |
| created_at  | timestamp    |                                           |
 
---
 
### Characters and gear
 
#### `characters`
The unified creature table. PCs, NPCs, and campaign monster **instances** are all rows here.
Generic SRD monster stat blocks live in `monster_templates` (below); a `monster_instance` is a
DM-crafted campaign creature, optionally seeded from a template.
 
| Column            | Type         | Notes                                          |
|-------------------|--------------|------------------------------------------------|
| id                | UUID PK      |                                                |
| campaign_id       | FK campaigns | not null — every character belongs to a campaign |
| created_by        | FK users?    | null for seed data                             |
| owned_by          | FK users?    | player who controls this PC; null for NPCs     |
| source_template_id| FK monster_templates?| provenance: template a monster_instance was seeded from (copy-on-spawn; never re-read) |
| name              | text         |                                                |
| type              | enum         | pc · npc · monster_instance                    |
| source            | enum         | srd · homebrew · ai_generated                  |
| lifecycle         | enum         | active · dead · retired (all types; `dead → active` allowed for revival) |
| status            | enum         | draft · published — visibility, default published |
| **Universal stat block (columns)** |              |                              |
| level             | int          | default 1; CR stored here for monsters         |
| challenge_rating  | decimal?     | null for PCs; for encounter balancing           |
| hp_max            | int          |                                                |
| hp_current        | int          |                                                |
| hp_temp           | int          | default 0                                      |
| armor_class       | int          |                                                |
| speed             | int          | base walking speed in feet                     |
| size              | enum         | tiny · small · medium · large · huge · gargantuan |
| alignment         | text?        |                                                |
| **System-specific (JSONB)** |                    |                              |
| ability_scores    | jsonb        | `{str:16, dex:14, con:12, int:10, wis:13, cha:8}` |
| saving_throws     | jsonb        | `{str:{proficient:true}, dex:{proficient:false},...}` |
| skills            | jsonb        | `{athletics:{proficient:true, expertise:false},...}` |
| senses            | jsonb        | `{darkvision:60, passive_perception:14}`       |
| features_traits   | jsonb        | array of `{name, description, source, uses?}`  |
| actions           | jsonb        | monster/NPC actions: `{name, desc, attack_bonus, damage}` |
| legendary_actions | jsonb?       | for boss monsters                              |
| lair_actions      | jsonb?       | for boss monsters                              |
| spell_slots       | jsonb?       | `{1:4, 2:3, 3:3, ...}` current/max per level  |
| currency          | jsonb        | `{cp:0, sp:0, ep:0, gp:50, pp:0}`             |
| death_saves       | jsonb?       | `{successes:0, failures:0}` — PCs only         |
| proficiencies     | jsonb        | `{weapons:[], armor:[], tools:[], languages:[]}` |
| personality       | jsonb?       | `{traits, ideals, bonds, flaws}` — PCs/NPCs   |
| **Metadata** |                                   |                              |
| description       | text?        | appearance, backstory, DM notes                |
| portrait_url      | text?        |                                                |
| deleted_at        | timestamp?   | soft-delete marker; characters are never hard-deleted (encounter/inventory/faction history is kept) |
| created_at        | timestamp    |                                                |
| updated_at        | timestamp    |                                                |
 
**Why one table:** Combat tracker iterates participants regardless of type. Faction membership,
inventory, and encounter participation all use the same FK. Queries like "all creatures in this
campaign" are trivial. The `type` discriminator lets the UI show the right form (full PC sheet
vs. NPC stat block vs. monster card).
 
**Why JSONB for ability scores:** A Pathfinder 2e character has different ability score rules
than 5e. JSONB lets the schema stay stable while the app layer validates different shapes per
ruleset. The tradeoff: you can't do `WHERE strength > 15` in SQL. If this becomes a real query
need, we add a generated column.

#### `monster_templates` (SRD reference)
Global, read-only SRD monster stat blocks. A DM crafts a campaign monster by spawning a
`characters` row (type `monster_instance`) seeded from a template — **copy-on-spawn**: the
instance owns its stats and edits to the template never propagate. Homebrew/custom monsters are
instances, not templates, so this table is SRD-only (`slug` is always present and unique). No
`campaign_id`, `created_by`, or visibility flag — templates are always-published reference data.

| Column            | Type    | Notes                                             |
|-------------------|---------|---------------------------------------------------|
| id                | UUID PK |                                                   |
| slug              | text    | unique, SRD identifier (e.g. 'aboleth')           |
| name              | text    |                                                   |
| size              | enum    | tiny · small · medium · large · huge · gargantuan |
| alignment         | text?   |                                                   |
| challenge_rating  | decimal?|                                                   |
| hp_max            | int     |                                                   |
| armor_class       | int     |                                                   |
| speed             | int     | base walking speed in feet                        |
| ability_scores    | jsonb   | seed-relevant stat block (same shapes as `characters`) |
| saving_throws     | jsonb   |                                                   |
| skills            | jsonb   |                                                   |
| senses            | jsonb   |                                                   |
| features_traits   | jsonb   |                                                   |
| actions           | jsonb   |                                                   |
| legendary_actions | jsonb?  |                                                   |
| lair_actions      | jsonb?  |                                                   |
| spell_slots       | jsonb?  |                                                   |
| source            | enum    | srd · homebrew · ai_generated (default srd)       |
| created_at        | timestamp |                                                 |
 
#### `classes` (SRD reference)
| Column     | Type    | Notes                                           |
|------------|---------|--------------------------------------------------|
| id         | UUID PK |                                                  |
| index      | text    | unique, SRD identifier (e.g. 'wizard')           |
| name       | text    |                                                  |
| hit_die    | int     | e.g. 8 for d8                                   |
| source     | enum    | srd · homebrew                                   |
| data       | jsonb   | full class data from 5e-bits (features by level, proficiencies, subclasses) |
| created_at | timestamp |                                                |
 
#### `character_classes` (multiclass join)
| Column       | Type          | Notes                                   |
|--------------|---------------|------------------------------------------|
| id           | UUID PK       |                                          |
| character_id | FK characters |                                          |
| class_id     | FK classes    |                                          |
| subclass     | text?         | chosen subclass name                     |
| level        | int           | levels in this class                     |
 
A level 5 Fighter / level 3 Wizard has two rows: (fighter, 5) and (wizard, 3).
Character.level = sum of all character_classes.level. Unique on (character_id, class_id) — a
character never holds the same class twice.
 
#### `spells` (SRD reference)
| Column        | Type    | Notes                                        |
|---------------|---------|-----------------------------------------------|
| id            | UUID PK |                                               |
| index         | text    | unique, SRD identifier (e.g. 'fireball')      |
| name          | text    |                                               |
| level         | int     | 0 = cantrip, 1–9 for leveled spells          |
| school        | text    | evocation, necromancy, etc.                   |
| casting_time  | text    | '1 action', '1 bonus action', '1 minute'     |
| range         | text    | '120 feet', 'Touch', 'Self'                  |
| components    | text[]  | ['V', 'S', 'M']                              |
| material      | text?   | material component description                |
| duration      | text    | 'Instantaneous', 'Concentration, up to 1 minute' |
| concentration | boolean |                                               |
| ritual        | boolean |                                               |
| description   | text    |                                               |
| higher_levels | text?   | upcasting description                         |
| spell_classes | text[]  | ['wizard', 'sorcerer'] — classes that can learn it |
| source        | enum    | srd · homebrew                                |
| created_at    | timestamp |                                             |
 
#### `character_spells`
| Column       | Type          | Notes                                   |
|--------------|---------------|------------------------------------------|
| id           | UUID PK       |                                          |
| character_id | FK characters |                                          |
| spell_id     | FK spells     |                                          |
| prepared     | boolean       | currently prepared (for prepared casters)|
| source       | text          | class · racial · feat · item             |

Unique on (character_id, spell_id) — a character never holds the same spell twice.
 
#### `item_templates` (SRD + homebrew definitions)
| Column             | Type         | Notes                                  |
|---------------------|-------------|----------------------------------------|
| id                 | UUID PK      |                                        |
| index              | text?        | SRD identifier, null for homebrew      |
| name               | text         |                                        |
| type               | enum         | weapon · armor · shield · adventuring_gear · tool · magic_item · potion · scroll · wondrous_item |
| rarity             | enum?        | common · uncommon · rare · very_rare · legendary · artifact |
| weight             | decimal?     | in pounds                              |
| cost_cp            | int?         | cost in copper pieces (easy math)      |
| requires_attunement| boolean      | default false                          |
| description        | text         |                                        |
| properties         | jsonb        | damage dice, AC bonus, weapon props (finesse, versatile), range, etc. |
| source             | enum         | srd · homebrew · ai_generated          |
| campaign_id        | FK campaigns?| null for SRD; set for homebrew         |
| created_by         | FK users?    | null for SRD                           |
| status             | enum         | draft · published (default published)  |
| created_at         | timestamp    |                                        |
 
#### `inventory_items` (owned instances)
| Column           | Type              | Notes                              |
|------------------|-------------------|------------------------------------|
| id               | UUID PK           |                                    |
| character_id     | FK characters     |                                    |
| item_template_id | FK item_templates |                                    |
| quantity         | int               | default 1                          |
| equipped         | boolean           | default false                      |
| attuned          | boolean           | default false                      |
| custom_name      | text?             | 'Sting', 'Staff of the Magi'      |
| custom_properties| jsonb?            | DM modifications to base template  |
| notes            | text?             |                                    |
 
---
 
### Sessions and encounters
 
#### `sessions`
| Column         | Type         | Notes                                    |
|----------------|--------------|-------------------------------------------|
| id             | UUID PK      |                                           |
| campaign_id    | FK campaigns |                                           |
| session_number | int          |                                           |
| title          | text?        |                                           |
| status         | enum         | planned · active · completed              |
| scheduled_for  | timestamp?   |                                           |
| started_at     | timestamp?   |                                           |
| ended_at       | timestamp?   |                                           |
| summary        | text?        | AI-generated or manual recap              |
| summary_status | enum?        | draft · published (for AI recaps)         |
| created_by     | FK users     |                                           |
| created_at     | timestamp    |                                           |
| updated_at     | timestamp    |                                           |

Unique on (campaign_id, session_number).

#### `encounters`
| Column      | Type         | Notes                                        |
|-------------|--------------|-----------------------------------------------|
| id          | UUID PK      |                                               |
| campaign_id | FK campaigns |                                               |
| session_id  | FK sessions? | null for pre-planned encounters               |
| name        | text         |                                               |
| type        | enum         | combat · social · exploration · puzzle · trap |
| status      | enum         | planned · active · completed                  |
| description | text?        |                                               |
| round       | int?         | current combat round (combat type only)       |
| turn_index  | int?         | index into sorted participants                |
| created_by  | FK users     |                                               |
| created_at  | timestamp    |                                               |
| updated_at  | timestamp    |                                               |
 
#### `encounter_participants`
| Column              | Type          | Notes                                  |
|---------------------|---------------|----------------------------------------|
| id                  | UUID PK       |                                        |
| encounter_id        | FK encounters |                                        |
| character_id        | FK characters |                                        |
| initiative          | int?          | rolled initiative value                |
| initiative_modifier | int           | DEX modifier for tiebreaking           |
| conditions          | jsonb         | `[{name:'stunned', expires_at:'end_of_next_turn'}]` |
| is_active           | boolean       | in the turn rotation; default true. Set false when a combatant dies/flees — kept visible (greyed/skull), skipped when advancing |
| is_surprised        | boolean       | surprise round; default false          |
| sort_order          | int           | resolved turn order; unique per encounter |
| turn_resources      | jsonb?        | `{action:true, bonus_action:false, reaction:false}` |

Live HP is `characters.hp_current` (there is no per-encounter HP override); a character therefore
can't be in two concurrent active combats. Initiative order: `initiative` desc, then
`initiative_modifier` desc, then the DM manually resolves remaining ties. `turn_index` on the
encounter walks active participants only.
 
---
 
### World building
 
#### `locations`
| Column      | Type          | Notes                                       |
|-------------|---------------|----------------------------------------------|
| id          | UUID PK       |                                              |
| campaign_id | FK campaigns  |                                              |
| parent_id   | FK locations? | self-reference for hierarchy                 |
| name        | text          |                                              |
| type        | enum          | world · plane · continent · region · settlement · district · building · room · landmark · dungeon · wilderness |
| description | text?         |                                              |
| tags        | text[]?       | freeform tags for filtering                  |
| metadata    | jsonb?        | population, climate, government, etc.        |
| status      | enum          | draft · published (default published)        |
| created_by  | FK users      |                                              |
| created_at  | timestamp     |                                              |
| updated_at  | timestamp     |                                              |
 
#### `factions`
| Column      | Type         | Notes                                        |
|-------------|--------------|-----------------------------------------------|
| id          | UUID PK      |                                               |
| campaign_id | FK campaigns |                                               |
| name        | text         |                                               |
| type        | enum         | guild · religious_order · government · military · criminal · noble_house · other |
| description | text?        |                                               |
| goals       | text?        |                                               |
| alignment   | text?        |                                               |
| status      | enum         | draft · published                              |
| created_by  | FK users     |                                               |
| created_at  | timestamp    |                                               |
| updated_at  | timestamp    |                                               |
 
#### `faction_members`
| Column       | Type          | Notes                                   |
|--------------|---------------|------------------------------------------|
| id           | UUID PK       |                                          |
| faction_id   | FK factions   |                                          |
| character_id | FK characters |                                          |
| role         | text?         | leader, lieutenant, member, ally, enemy  |
| rank         | text?         | faction-specific rank title              |
| reputation   | int?          | player reputation score with faction     |

Unique on (faction_id, character_id) — a character holds at most one membership row per faction.

---
 
### Notes (unified)
 
#### `notes`
| Column       | Type         | Notes                                       |
|--------------|--------------|----------------------------------------------|
| id           | UUID PK      |                                              |
| campaign_id  | FK campaigns |                                              |
| type         | enum         | session_log · lore · story_arc · recap · planning · dm_secret |
| title        | text?        |                                              |
| content      | text         |                                              |
| pinned       | boolean      | default false                                |
| status       | enum         | draft · published                             |
| created_by   | FK users     |                                              |
| created_at   | timestamp    |                                              |
| updated_at   | timestamp    |                                              |
| **Entity links (nullable FKs)** |            |                              |
| session_id   | FK sessions? | for session logs, recaps                     |
| character_id | FK characters?| for character lore, backstory               |
| location_id  | FK locations? | for location lore                           |
| faction_id   | FK factions?  | for faction lore                            |
| encounter_id | FK encounters?| for encounter notes                         |
 
A note can link to multiple entities simultaneously — e.g. a lore entry about a
character at a location belonging to a faction. The `dm_secret` type is only visible
to users with the `dm` campaign role.
 
---
 
### SRD reference tables
 
These are seeded from `5e-bits/5e-database` at setup time. Read-only in normal use.
 
#### `conditions`
| Column      | Type    | Notes                              |
|-------------|---------|-------------------------------------|
| id          | UUID PK |                                     |
| index       | text    | unique, e.g. 'blinded'             |
| name        | text    | 'Blinded'                          |
| description | text    | full rules text                    |
 
#### `damage_types`
| Column      | Type    | Notes                              |
|-------------|---------|-------------------------------------|
| id          | UUID PK |                                     |
| index       | text    | unique, e.g. 'fire'               |
| name        | text    | 'Fire'                             |
| description | text    |                                     |
 
#### `equipment_properties`
| Column      | Type    | Notes                              |
|-------------|---------|-------------------------------------|
| id          | UUID PK |                                     |
| index       | text    | unique, e.g. 'finesse'            |
| name        | text    | 'Finesse'                          |
| description | text    |                                     |
 
---
 
### AI infrastructure
 
#### `ai_interactions`
Scaffolded in Phase 0, populated in Phase 3.
 
| Column        | Type         | Notes                                     |
|---------------|--------------|-------------------------------------------|
| id            | UUID PK      |                                           |
| campaign_id   | FK campaigns?|                                           |
| user_id       | FK users     |                                           |
| feature       | text         | npc_generation · rules_qa · session_recap · encounter_building · lore_query |
| prompt        | text         |                                           |
| tool_calls    | jsonb?       | tools invoked during this interaction     |
| response      | text         |                                           |
| model         | text         | e.g. 'claude-sonnet-4-6'                |
| tokens_input  | int          |                                           |
| tokens_output | int          |                                           |
| latency_ms    | int          |                                           |
| feedback      | enum?        | thumbs_up · thumbs_down                  |
| created_at    | timestamp    |                                           |
 
---
 
## Key relationships diagram
 
```
users ──┬── campaign_members ──── campaigns
        │                            │
        │                    ┌───────┼────────┬────────────┐
        │                    │       │        │            │
        │                 sessions  characters locations  factions
        │                    │       │    │      │          │
        │                encounters  │    │      │    faction_members
        │                    │       │    │      │
        │         encounter_participants  │      │
        │                            │    │      │
        │                     character_classes  │
        │                     character_spells   │
        │                     inventory_items    │
        │                            │           │
        │                        item_templates  │
        │                                        │
        └───── notes ────────────────────────────┘
               (links to sessions, characters,
                locations, factions, encounters)
```
 
---
 
## Indexes to plan
 
- `characters`: campaign_id, type, srd_index, source
- `spells`: level, school, name (trgm for fuzzy search)
- `item_templates`: type, rarity, name (trgm)
- `locations`: campaign_id, parent_id, type
- `notes`: campaign_id, type, created_at
- `encounter_participants`: encounter_id, sort_order
- `campaign_members`: campaign_id, user_id (unique)
- `ai_interactions`: campaign_id, feature, created_at
Phase 3 additions: pgvector indexes on notes.content and locations.description
for RAG semantic search; tsvector indexes on the same for keyword search.
 
---
 
## Conventions
 
- All PKs are UUIDs (generated by the database via `gen_random_uuid()`).
- All tables have `created_at` (default now). Mutable tables also have `updated_at`.
- Nullable FKs use `?` suffix in this doc.
- Enums are Postgres enums defined in migrations, mirrored as TypeScript union types.
- JSONB columns have corresponding TypeScript interfaces validated at the application layer.
- `status: draft | published` is a visibility flag (default `published`); a creator may set
  `draft` to hide a row until they publish it. No approval gate (ADR-009 retired).
- `source: srd | homebrew | ai_generated` appears on content that can come from multiple origins.