


# Product Brief — Tavern: D&D DM Assistant & Multiplayer Companion
 
## What is this?
 
A web application that helps Dungeon Masters run D&D 5e campaigns and gives players a
shared, live view of the game. It combines a deterministic game engine (dice, combat,
rules) with AI-powered assistance (NPC generation, lore search, session recaps) in a
single tool that works for both session prep and at-the-table play.
 
## Who is it for?
 
### Primary: The Dungeon Master
- Prepares sessions: world-building, encounter design, NPC creation
- Runs sessions: combat tracker, dice, notes, quick rule lookups
- Maintains the campaign bible: lore, factions, locations, timelines
- Wants AI help for improv and reference — but needs game math to be
  deterministic and trustworthy
### Secondary: Players
- View and edit their character sheet
- See combat state (initiative, HP, conditions) in near-real-time
- Roll dice with automated modifiers
- Reference rules, spells, and items from the SRD
## Core workflows
 
### Prep mode (between sessions)
- Create and manage campaigns, player invites, and settings
- Build and edit characters (PCs and NPCs with full stat blocks)
- Write and organize lore entries (the campaign bible)
- Plan sessions: outline encounters, key NPCs, plot hooks
- Use AI to generate NPCs, location descriptions, plot hooks, names
- Review and edit AI-generated session recaps
### Session mode (at the table)
- Run combat: initiative tracker, HP, conditions, turn order, lair/legendary actions
- Roll dice with full 5e notation and modifier support
- Quick-reference rules, spells, and conditions from the SRD
- Take running session notes (timestamped log)
- AI-assisted rulings for ambiguous situations
- Players see shared combat state and their own sheets (polling, 2–5s refresh)
## What it is NOT
- **Not a virtual tabletop** — no battle maps, tokens, or fog of war (at least not in MVP)
- **Not a DM replacement** — AI assists, never overrides; the DM is always in control
- **Not a copyrighted rules database** — SRD content only (sourced from 5e-bits/5e-database)
- **Not a communication tool** — complements Discord / in-person play, doesn't replace it
- **Not system-agnostic at launch** — 5e only, but the data model is designed for future flexibility
## Design principles
 
1. **DM authority**: The DM is always in control. AI suggestions are suggestions.
   Game state changes require explicit DM or player action.
2. **Trust the engine**: Dice, HP, initiative, conditions — all deterministic code.
   These numbers must be provably correct.
3. **AI as improv partner**: Claude helps the DM riff (generating, answering,
   summarizing) but never fabricates game state it could look up.
4. **Progressive complexity**: A new user can create a campaign and run combat
   in under five minutes. World-building, lore, and AI features surface when
   wanted, not before.
5. **Offline-tolerant**: Core game mechanics work without an API call to Claude.
   AI features degrade gracefully when unavailable.
## Feature map by module
 
### Character sheets
Ability scores (with modifiers), saving throws, skills (proficiency / expertise),
HP (current / max / temp), AC, speed, hit dice, death saves, class features by
level, subclass features, racial traits, background, spell slots and prepared
spells (multiclass-aware), inventory with weight and attunement, currency,
proficiencies, languages, personality / ideals / bonds / flaws, notes.
Supports both full PC sheets and simplified NPC stat blocks.
 
### Rules reference
Searchable SRD content: conditions, actions in combat, spellcasting rules,
ability checks / saving throws, equipment tables, weapon properties, spell
descriptions (filterable by class / level / school), class and race features.
Designed for quick lookup during play. DMs can add homebrew rules that
supplement (never replace) SRD entries.
 
### Dice & mechanics
Full 5e dice notation parser (e.g. `2d6+4`, `4d6kh3`, `1d20+5 adv`).
Advantage / disadvantage, critical hits, modifier stacking, roll history.
Integrated with character sheets (click "Athletics" → rolls `1d20 + modifier`).
Integrated with combat (attack rolls resolve against target AC).
 
### Campaigns
Name, setting, status (active / paused / completed), house rules, player roster
with invite system, DM assignment. Parent container for sessions, encounters,
characters, and world-building content. Multi-campaign support.
 
### Session notes
Pre-session: planning notes, encounter prep, recap of last session.
In-session: timestamped running log, pinned items for quick reference.
Post-session: recap (AI-generated draft, DM-editable), XP / milestone awards,
loot distributed, plot thread updates.
 
### Encounters & combat
Initiative tracker (with DEX tiebreakers), turn order, HP tracking for all
combatants, condition tracking (with auto-expiry where rules specify),
action / bonus action / reaction usage per turn, concentration checks,
lair actions, legendary actions, monster stat blocks pulled from SRD.
 
### World building (campaign bible)
Locations (hierarchical: continent → region → city → building), NPCs (with
faction ties and relationships), factions (goals, attitudes, player reputation),
lore entries (history, religion, magic), timelines / calendars, tags and
cross-references between entries. All content is RAG-indexed for AI queries
using hybrid search (pgvector + tsvector).
 
### AI assistant
NPC generation (personality, motivation, stat block), location descriptions,
plot hooks, name generation, rules Q&A (grounded in SRD via tool call),
session recap drafts, encounter balancing suggestions. All AI interactions
go through tool calling — Claude reads game state, never invents it. All
interactions logged to `ai_interactions` for observability. Content
auto-publishes; a creator can save any entry as a `draft` to keep it hidden
from the campaign bible, encounters, and RAG until they publish it.
 
### Content library
SRD monster stat blocks (searchable by CR, type, environment), SRD magic items,
SRD spells, mundane equipment. Seeded from `5e-bits/5e-database` JSON files.
DMs can add homebrew entries following the same schema. All entries are typed
and validated.
 
## MVP scope (Phases 0–1)
 
| Included                              | Excluded (Phase 2+)                  |
|---------------------------------------|--------------------------------------|
| Campaign CRUD + player invites        | AI-powered NPC generation            |
| Character sheets (PC + NPC)           | AI lore / rules Q&A                  |
| Dice engine (full 5e notation)        | Session recap generation             |
| Combat / initiative tracker           | Campaign bible with RAG              |
| SRD rules reference (searchable)      | Prompt management system             |
| Session notes (manual)                | Battle maps / VTT features           |
| Auth + DM / player roles              | Mobile app                           |
| Near-real-time polling sync           | WebSocket upgrade                    |
| SRD seed data from 5e-bits            | Homebrew content marketplace         |
 
## Success criteria
- A DM can run a full combat encounter using only this tool
- A player can view their sheet and see combat updates within 5 seconds
- Dice math is verifiably correct for all standard 5e roll types
- A new user can create a campaign and start an encounter in under 5 minutes
- AI-generated content (Phase 3) is consistent with established campaign lore
- All AI interactions are logged with latency, token cost, and feature attribution