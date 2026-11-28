# Shadow Ascension · The Hunter System

> Build the engine. Develop the athlete. Reinforce the structure.
> Build capability. Demonstrate mastery. Evolve beyond your former self.

Shadow Ascension is a whole-person development system organised around a Hunter identity. It is not a workout tracker — it is a set of interconnected progression engines that develop the body, the mind and the character, with demonstrated mastery (not participation) as the requirement for advancement.

## The Ten Disciplines

### Flagship progression systems

| Module | Purpose | What it develops |
| --- | --- | --- |
| **Calisthenics Tree** | Living capability tree with prerequisite-gated unlocks | Bodyweight skill, control, isometric and dynamic mastery |
| **Mastery Forge** | Strategic self-governance academy | Composure, discipline, patience, judgment — the Ten Pillars, Tactical Crucible, Strategic Journal |
| **Gibborim Protocol** | Biblical-inspired character development | Strength, courage, skill, responsibility, capacity — governed by character |

### Specialized physical disciplines

| Module | Purpose | What it develops |
| --- | --- | --- |
| **Weight Training Lab** | Load and performance-driven strength engineering | Absolute/relative strength, hypertrophy, progressive overload, PR tracking |
| **Athletic Mastery** | Turn strength into athletic performance | Speed, explosive power, agility, deceleration & landing, coordination, conditioning |
| **Structural Fortress** | Build the supporting structures | Tendon capacity, joint control, stability, tissue tolerance — safety-first, comfort-tracked |

### Remaining disciplines (planned)

Mobility Lab · Meditation & Breath · Scholar's Dungeon · Cognitive Conditioning

## The Hunter System

- **Rank Assessment** — Five ranks (Initiate → Adept → Elite → Master → Monarch), each requiring demonstrated competency across *all three* flagship modules. Rank is awarded by assessment, never automatically.
- **Achievements** — 36 milestones with predicate-based auto-detection across every module.
- **Analytics** — attribute radar, XP timeline, module activity, mastery progress.
- **Chronicle** — unified personal evolution record (sessions, decisions, studies, trials, achievements, rank changes).
- **Hunter AI Advisor** — grounded in actual state, never invents records.
- **Hunter Physical Intelligence Engine (HPIE)** — cross-module coordinator that prevents stacking excessive workload across strength, athletic, structural and calisthenics training. Explains *why* it recommends something.

## AI Coaches (server-side)

All AI runs on the backend via `z-ai-web-dev-sdk` — never in client code.

- `/api/coach/iron` — Iron Coach. Enforces: *a completed set is not a successful set* — technique, effort, ROM, pain and recovery matter. Never just "add 5 kg next week".
- `/api/coach/athletic` — Athletic Coach. Conservative for high-impact training; one better test result does not prove improvement — repeatability and consistent conditions matter.
- `/api/coach/structural` — Structural Coach. **Does NOT diagnose tendon/ligament/joint conditions.** Persistent or significant pain (comfort ≥5/10 across sessions) triggers professional-evaluation referral, never AI-generated rehab.
- `/api/coach/physical-intelligence` — HPIE, the cross-module coordinator.
- `/api/hunter/recommendations` — Hunter System advisor for character/mind development.

## Server-controlled progression

Progression is domain-controlled. Every capability status transition is validated by `/api/progression/transition` before it is applied: prerequisites must be satisfied, mastery requires verified evidence, verification requires submitted evidence. The client applies optimistically and rolls back on rejection.

## Tech Stack

- **Next.js 16** (App Router) + **TypeScript 5**
- **Tailwind CSS 4** + **shadcn/ui** (New York style) + lucide-react
- **Zustand** with persist middleware + versioned migrations (client-side state)
- **Prisma** (SQLite) available for server-side persistence
- **z-ai-web-dev-sdk** for backend AI coaches
- recharts for analytics

## Getting Started

```bash
# install
bun install

# set up environment
cp .env.example .env

# push database schema (SQLite)
bun run db:push

# develop
bun run dev
```

Open the app and begin as an Initiate Hunter. All progression is stored locally in the browser (localStorage) for the MVP; the progression state machine is mirrored server-side in the transition validator for production hardening.

## Project Structure

```
src/
  app/                 # Next.js App Router — single route "/" + API routes
    api/
      coach/           # iron · athletic · structural · physical-intelligence
      hunter/          # recommendations
      progression/     # transition validator
  components/
    calisthenics/      # Calisthenics Tree module
    mastery-forge/     # Mastery Forge module
    gibborim/          # Gibborim Protocol module
    weight-training/   # Weight Training Lab module
    athletic/          # Athletic Mastery module
    structural/        # Structural Fortress module
    hunter/            # Hunter System (command, ranks, achievements, analytics, chronicle)
    shared/            # reusable capability/evidence/coach components
    shell/             # sidebar navigation
    ui/                # shadcn/ui primitives
  data/                # all authored content (skills, pillars, scripture, exercises, protocols...)
  lib/                 # types, store, progression state machine, achievement watcher
```

## Philosophy

> **Calisthenics measures what your body can do. Mastery Forge measures how you govern yourself. Gibborim develops what kind of capable person you become.**

Strength without character destroys the capable. Capability without character is Joab's path. The fortress is not built by forcing the body — it is built by progressively strengthening the structures that support capability.

## Safety

Structural Fortress is not a medical diagnosis or a substitute for professional rehabilitation. Persistent, worsening or significant pain should trigger professional evaluation. No punitive streak mechanics anywhere in the system — missed commitments trigger review and adjustment, not guilt.

## Status

MVP running entirely client-side with localStorage persistence. Roadmap: authentication, Prisma-backed persistence per hunter, AI video analysis for technique feedback, coach verification workflow, Mobility Lab, Meditation & Breath, Scholar's Dungeon, Cognitive Conditioning.
