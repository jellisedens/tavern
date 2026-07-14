# Data Model — Tavern
 
## Design principles
 
**Creature unification.** PCs, NPCs, and monsters share a single `characters` table with a
`type` discriminator. Combat tracker, inventory, and encounter logic all work the same
regardless of creature type.
 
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
 
**Draft status for AI content.** Any AI-generated content (characters, locations, notes) enters
as `status: draft`. The DM reviews and approves before it becomes canon. (See ADR-009.)
 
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
| created_by  | FK users  |                                               |
| created_at  | timestamp |                                               |
| updated_at  | timestamp |                                               |
 
#### `campaign_members`
| Column      | Type         | Notes                                    |
|-------------|--------------|-------------------------------------------|
| id          | UUID PK      |                                           |
| campaign_id | FK campaigns |                                           |
| user_id     | FK users     |                                           |
| role        | enum         | dm · player · spectator                   |
| joined_at   | timestamp    |                                           |
 
Unique constraint on (campaign_id, user_id).
 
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
The unified creature table. PCs, NPCs, and monsters are all rows here.
 
| Column            | Type         | Notes                                          |
|-------------------|--------------|------------------------------------------------|
| id                | UUID PK      |                                                |
| campaign_id       | FK campaigns?| null for SRD monster templates                 |
| created_by        | FK users?    | null for SRD seed data                         |
| owned_by          | FK users?    | player who controls this PC; null for NPCs     |
| source_template_id| FK characters?| if monster_instance, points to its template   |
| name              | text         |                                                |
| type              | enum         | pc · npc · monster_template · monster_instance |
| source            | enum         | srd · homebrew · ai_generated                  |
| status            | enum         | active · dead · retired · draft                |
| srd_index         | text?        | SRD identifier (e.g. 'aboleth') for templates  |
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
Character.level = sum of all character_classes.level.
 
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
| status             | enum         | approved · draft                       |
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
| summary_status | enum?        | draft · approved (for AI recaps)          |
| created_by     | FK users     |                                           |
| created_at     | timestamp    |                                           |
| updated_at     | timestamp    |                                           |
 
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
| hp_override         | int?          | if HP differs from character sheet     |
| conditions          | jsonb         | `[{name:'stunned', expires_at:'end_of_next_turn'}]` |
| is_active           | boolean       | still in combat; default true          |
| is_surprised        | boolean       | surprise round; default false          |
| sort_order          | int           | resolved turn order                    |
| turn_resources      | jsonb?        | `{action:true, bonus_action:false, reaction:false}` |
 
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
| status      | enum          | approved · draft                             |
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
| status      | enum         | approved · draft                              |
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
| status       | enum         | approved · draft                             |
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
- `status: draft | approved` appears on any entity that AI can generate (ADR-009).
- `source: srd | homebrew | ai_generated` appears on content that can come from multiple origins.