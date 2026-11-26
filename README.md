# Shadow Ascension: The Hunter System

A holistic personal evolution, strength, calisthenics, recovery, and cognitive mastery platform. It pairs structured physical training and real-world biometric tracking with an RPG-inspired progression engine (`Rank E` through `Rank SS`) built on a dark-first ARISE design system (`#070B12` void dark, `#151F2E` card surfaces, `#37B7FF` electric cyan, `#1688E8` action blue, and `#36D399` emerald).

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Navigation & Screen Hierarchy](#navigation--screen-hierarchy)
3. [Complete Page & Module Reference](#complete-page--module-reference)
4. [Core User Flows](#core-user-flows)
5. [Integrations & APIs](#integrations--apis)
6. [Data Interconnectivity Map](#data-interconnectivity-map)
7. [Build, Dev & Android APK Commands](#build-dev--android-apk-commands)

---

## Architecture Overview

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide icons, Recharts (progress & transformation charts), Canvas Confetti (rank/workout celebrations).
- **Backend (`server.ts`):** Express server running on port `3000` with Vite middleware in development and static `dist/` serving in production, exposing server-side `@google/genai` (`gemini-3.8-flash`) routes with deterministic offline/fallback responses.
- **Persistence (`src/services/hunterStorage.ts`):** Client-side `localStorage` store under `shadow_ascension_*` keys, supporting full JSON archive export and clean reset.
- **Core SDK (`src/sdk/index.ts`):** `@shadow-ascension/sdk` exporting `HunterEngine` (level math, rank advancement evaluation, bio-readiness scoring, and rank tier definitions).
- **Mobile Packaging (`scripts/build_apk.py` + `public/manifest.webmanifest`):** Standalone signed Android APK builder (`com.shadowascension.hunter`) wrapping the compiled production bundle in a hardware-accelerated portrait WebView (`shadow-ascension.apk`).

---

## Navigation & Screen Hierarchy

```text
Launch App
 ├── [!profile.onboarded] ──> Fullscreen KYC Registration & Personal Gauge (OnboardingFlow)
 └── [profile.onboarded]  ──> Main Application Shell
       ├── Primary Bottom / Top Nav (4 Destinations)
       │     ├── Home (DashboardView)
       │     ├── Train (TrainView)
       │     ├── Progress (ProgressView)
       │     └── Profile (ProfileHubView)
       ├── Secondary Sub-Views (Top Bar with Back Arrow + Title + Optional Action)
       │     ├── workout_detail (WorkoutDetailView)
       │     ├── custom_builder (CustomWorkoutBuilderView)
       │     ├── profile_edit (ProfileSettingsView)
       │     ├── rank_assessment (RankAssessmentView)
       │     ├── quests_badges (QuestsAchievementsView)
       │     ├── analytics (AnalyticsTransformationView)
       │     ├── nutrition (NutritionView)
       │     ├── biohacking (BiohackingView)
       │     ├── system_ai (HunterAICoachView)
       │     ├── iron_path (WeightTrainingView)
       │     ├── calisthenics (CalisthenicsView)
       │     ├── athletic (AthleticDevelopmentView)
       │     ├── structural (StructuralFortressView)
       │     ├── mobility (MobilityView)
       │     ├── meditation (MeditationView)
       │     ├── scholar (ScholarDungeonView)
       │     ├── cognitive (CognitiveConditioningView)
       │     ├── demons_discipline (DemonsDisciplineView -> "Mastery Forge")
       │     └── gibborim (GibborimProtocolView)
       └── Fullscreen Training Overlay
             └── ActiveWorkoutScreen (live timer, set logging, rest countdown, completion)
```

---

## Complete Page & Module Reference

### 1. Primary Destinations

| Screen | File | Purpose & Key Capabilities |
| :--- | :--- | :--- |
| **Home** | `src/views/DashboardView.tsx` | Daily command view. Displays greeting, Player Rank & XP progress bar, dominant **Daily Quest** card (adapts dynamically across Ready, In Progress, Completed, and Recovery Day states), Weekly Workouts & Active Days cards, 7-day interactive Weekly Schedule strip, Quick Actions (View Program, Log Progress, Daily Briefing, Rank Trials), and Rank Explanation sheet. |
| **Train** | `src/views/TrainView.tsx` | Training hub. Shows the active generated `TrainingProgram`, 7-day overview strip, program regeneration confirmation, weekly workout schedule list, **Custom Workouts** library (create, launch, delete), and the 10 **Specialized Training Modules** covering physical, mental, and intellectual disciplines. |
| **Progress** | `src/views/ProgressView.tsx` | Physical telemetry & history. Supports Week / Month / Year filtering, active minutes & workout frequency charts, bodyweight trend chart (`kg`/`lbs` unit-aware), body measurement logger (weight, body fat %, waist, chest, arms), completed workout history inspector, and link to full **Transformation Reports**. |
| **Profile** | `src/views/ProfileHubView.tsx` | Identity, stats, and settings. Features the **Player Card** with avatar, Rank/Level/XP bar, 6 explained primary attributes (`STR`, `END`, `VIT`, `INT`, `WIS`, `WIL`), direct buttons for **Edit Profile** and **Rank Assessment**, **Achievements** showcase + modal filter (`All / Unlocked / Locked`), **Fuel & Recovery** quick card, **Ascendant Membership** modal, and grouped settings (**Account**, **Training**, **Preferences & Reminders**, **Data & Support**). |

### 2. Fullscreen Workflows & Modals

| Component | File | Purpose & Key Capabilities |
| :--- | :--- | :--- |
| **KYC Registration & Personal Gauge** | `src/components/OnboardingFlow.tsx` | Mandatory 8-step intake for new users (`!profile.onboarded`) plus a welcome gate and calibration screen. Captures identity, training history, biometrics (`kg`/`lbs`, `ft/in`/`cm`), joint & injury safeguards, primary goal, session duration (`20/30/45/60 min`), #1 bottleneck, physical/cardio/mobility gauge, sleep/stress/hydration/study habits, equipment, and weekly schedule. Displays a **Personal Diagnostic Verdict** before generating the system state. |
| **Active Workout Mode** | `src/components/ActiveWorkoutScreen.tsx` | Distraction-free fullscreen workout runner. Auto-saves `ActiveWorkoutDraft` after every interaction, tracks live session elapsed duration, supports per-set weight/reps editing & completion toggles, triggers configurable auto-rest countdown timer with sound/haptics, handles session completion/XP rewards, and logs the finished `WorkoutSession`. |
| **Daily System Briefing** | `src/components/DailySystemNotificationModal.tsx` | Triggered on demand from Home ("Daily Briefing"). Dynamically generates 3 daily quests (Physical, Scholarly, Fuel/Recovery) tailored to the user's current Rank, unmet competency milestones, protein/hydration targets, injury safeguards, study focus, and biohacking readiness score. |
| **Comprehensive Reader** | `src/components/ComprehensiveReaderModal.tsx` | Interactive multi-page book reader used by **Scholar's Dungeon**, featuring canonical study texts (*The 33 Strategies of War*, *Meditations*, *Thinking, Fast and Slow*), pagination, tactical doctrines, key vocabulary definitions, reading time logging, and comprehension quizzes. |
| **Live Workout Modal** | `src/components/LiveWorkoutSessionModal.tsx` | Supplemental session timer/logger modal supporting standalone timer-based workout execution. |
| **Onboarding Roadmap** | `src/components/OnboardingRoadmapModal.tsx` | Displays the 5-phase progression roadmap from `Rank E` (Awakening) through `Rank SS` (Ascendant). |

### 3. Specialized Sub-Views (`src/views/*`)

#### Training & Program Management
- **`WorkoutDetailView.tsx` (`workout_detail`):** Pre-session briefing showing muscle focus, estimated duration, XP reward, exercise breakdown, form cues, and previous performance history before launching `ActiveWorkoutScreen`.
- **`CustomWorkoutBuilderView.tsx` (`custom_builder`):** Lets users compose custom workouts by adding exercises from the library or creating custom movements with sets, target reps, rest intervals, and default weights.
- **`WeightTrainingView.tsx` (`iron_path`):** Barbell and resistance training lab for strength splits, progressive overload tracking, and tonnage focus.
- **`CalisthenicsView.tsx` (`calisthenics`):** Interactive skill tree (`foundational` -> `intermediate` -> `advanced` -> `ss_mastery`) enforcing strict prerequisite chains (e.g., scapular push-ups/pull-ups before muscle-ups, pistols, or levers).
- **`AthleticDevelopmentView.tsx` (`athletic`):** Speed, agility, explosive power, and conditioning drills.
- **`StructuralFortressView.tsx` (`structural`):** Tendon, ligament, and joint resilience protocols (Achilles/patella, elbow/wrist, shoulder/scapula, hip/spine, grip/forearm) with tissue comfort scoring.
- **`MobilityView.tsx` (`mobility`):** Guided joint range-of-motion and active control routines.

#### Mind, Character & Intellect
- **`MeditationView.tsx` (`meditation`):** Guided autonomic regulation (Box Breathing, 4-7-8, Mindfulness, Visualization, Evening Wind-down) logging pre/post stress shifts and XP.
- **`ScholarDungeonView.tsx` (`scholar`):** Personal library manager for books, pages/chapters read, insights, vocabulary, and launching `ComprehensiveReaderModal` + AI comprehension quizzes.
- **`CognitiveConditioningView.tsx` (`cognitive`):** CBT-style cognitive reframing journal connected to `/api/gemini/cognitive-reframe` to distinguish genuine injury/distress from motivational friction.
- **`DemonsDisciplineView.tsx` (`demons_discipline`):** Displayed as **Mastery Forge**. Strategic composure and long-term decision-making scenario trials across 10 pillars (Discipline, Longevity, Strategic Patience, Composure, etc.) awarding Wisdom XP.
- **`GibborimProtocolView.tsx` (`gibborim`):** Multi-day virtue and character habit challenges (Courage, Strength, Consistency, Responsibility, Patience, Self-Control, Recovery After Setbacks).

#### Recovery, Nutrition, Progression & Settings
- **`NutritionView.tsx` (`nutrition`):** Daily macro tracker (Calories, Protein, Carbs, Fat) with quick-add whole foods, hydration tracker, scale weight sync, and local Progress Photo vault (front/side/back poses).
- **`BiohackingView.tsx` (`biohacking`):** Sleep hours/quality, HRV, resting heart rate, daily steps, hydration, stress, energy, and mood tracking with composite Recovery Readiness scoring.
- **`HunterAICoachView.tsx` (`system_ai`):** Interactive tactical AI coach powered by `/api/gemini/chat` and `/api/gemini/generate-workout`, grounded in the user's live Rank, weight targets, competencies, and recovery readiness.
- **`RankAssessmentView.tsx` (`rank_assessment`):** Evaluates promotion eligibility across `Rank E` to `Rank SS`, displays a live multidimensional readiness matrix (Strength, Conditioning, Joint Resilience, Intellect & Composure), provides a 4-step Guided Assessment wizard to auto-verify benchmarks, and triggers Rank Promotion ceremonies.
- **`QuestsAchievementsView.tsx` (`quests_badges`):** Full management of daily/weekly quests, Dungeon Expeditions & Boss Battles, and achievement badges.
- **`AnalyticsTransformationView.tsx` (`analytics`):** Longitudinal body recomposition charts, volume tonnage charts, calisthenics progression benchmarks, and downloadable `.txt` transformation dossier export.
- **`ProfileSettingsView.tsx` (`profile_edit`):** Dedicated editor for identity, codename, biometrics (`kg`/`lbs`), primary objective, session duration, injury notes, equipment checklist, dynamic fuel target recalculation, optional training program re-sync, and shortcut to `Rank Assessment`.

---

## Core User Flows

### 1. Tailored KYC Registration & Personal Gauge Flow
1. Unregistered users (`profile.onboarded === false`) are gated into `OnboardingFlow` with no bypass/skip option.
2. User completes 8 sequential diagnostic steps:
   - **Identity & Background:** Name, auto-suggested Callsign, Age, Sex, Training Background, and prior training notes.
   - **Body & Joint Screening:** Unit switcher (`kg`/`lbs`, `ft/in`/`cm`), height, current/target weight, waist, body fat %, and sensitive joint zones (`Shoulders`, `Lower Back`, `Knees`, `Wrists/Elbows`, `Ankles/Achilles`) + injury details.
   - **Mission & Bottleneck:** Primary goal, realistic session duration (`20–60 min`), and #1 bottleneck (`Consistency & Time`, `Recovery & Energy`, `Nutrition Discipline`, `Mobility & Joint Stiffness`, `Focus & Mental Stress`).
   - **Physical, Cardio & Mobility Gauge:** Strict push-ups, dead-hang pull-ups, bodyweight squats, hollow plank hold, dead hang hold, deep squat check, overhead reach check, and 20-min cardio stamina check. Updates starting Rank preview (`Rank E` vs `Rank D`) live.
   - **Mind & Recovery Gauge:** Average sleep, daily stress (`1–10`), daily hydration, breathwork experience, daily study minutes, and reading topics.
   - **Environment:** Equipment access selector.
   - **Weekly Rhythm:** Training frequency (`2–6 days/week`) and weekday split (`Mon–Sun`).
   - **Personal Diagnostic Verdict:** Summarizes derived Archetype, gauged starting Rank, 6 calibrated attributes, bottleneck strategy, active joint safeguards, and daily nutrition/hydration/sleep targets.
3. On confirmation, `OnboardingFlow` saves the calibrated `HunterProfile`, `HunterAttributes`, `BiohackingMetrics`, auto-verified `CompetencyMilestone[]`, Day-1 `BodyMeasurementLog`, tailored starter `Quest[]`, unlocks the `System Awakening` badge, and generates the personalized `TrainingProgram` via `generatePersonalizedProgram()`.

### 2. Daily Training & Active Workout Execution
1. **Home (`DashboardView`)** or **Train (`TrainView`)** surfaces today's `ProgramDay` or any `CustomWorkout`.
2. User can inspect movements in **`WorkoutDetailView`** or press **Start Quest / Start Workout**.
3. `App.tsx` builds an `ActiveWorkoutDraft` and saves it continuously to `localStorage` (`shadow_ascension_active_workout_draft`) so accidental exits can be resumed cleanly from the header or Home card.
4. Inside **`ActiveWorkoutScreen`**:
   - Elapsed timer runs automatically.
   - Checking off a set logs actual weight/reps and triggers the rest timer (if `autoStartRestTimer` is enabled in Preferences).
   - Completing the workout writes a `WorkoutSession`, awards XP (`HunterStorage.addWorkout()` -> `addXp()`), clears the draft, and updates weekly consistency and Dashboard state.

### 3. Profile Calibration <-> Rank Elevation Loop
1. Updating biometrics, equipment, or objectives in **`ProfileSettingsView`** can dynamically recalculate daily calorie/protein targets and optionally regenerate the weekly training split (`Sync Training Program`).
2. Clicking **Proceed to Rank Assessment** (or opening **Rank Trials** from Home or Profile) enters **`RankAssessmentView`**.
3. Completing the 4-step Guided Assessment or verifying competencies individually updates `CompetencyMilestone[]`. When all milestones for the next Rank are verified, `HunterStorage.evaluateRankAdvancement()` unlocks promotion via `HunterStorage.promoteRank()`.

---

## Integrations & APIs

### 1. Server-Side Gemini AI API (`server.ts`)
Uses `@google/genai` (`gemini-3.8-flash`) via `GEMINI_API_KEY` (configured server-side via environment variables; never exposed to the client). Every endpoint includes timeout protection and a structured fallback response if no API key is present:
- `POST /api/gemini/chat` -> Powers `HunterAICoachView` using user telemetry (`name`, `rank`, `currentWeight`, `targetWeight`, `workoutDuration`, `competencies`, `verifiedSkills`, `recoveryScore`).
- `POST /api/gemini/generate-workout` -> Generates structured JSON warmups, exercises, cooldowns, and tactical notes respecting rank and prerequisite safety rules.
- `POST /api/gemini/scholar-quiz` -> Generates 3 comprehension, critical-thinking, and practical synthesis questions for active books in `ScholarDungeonView`.
- `POST /api/gemini/cognitive-reframe` -> Analyzes cognitive distortions and returns reframed perspectives plus breathing/execution protocols for `CognitiveConditioningView`.

### 2. Core Engine SDK (`src/sdk/index.ts`)
- `@shadow-ascension/sdk` (`v1.0.0`) provides `HunterEngine.calculateLevel()`, `HunterEngine.evaluateRankAdvancement()`, `RANK_TIERS`, and typed bio-readiness interfaces for portable progression logic.

### 3. Audio, Haptics & Visual Feedback
- **Web Audio API (`src/utils/soundEffects.ts`):** Synthesizes system cues (`click`, `system_alert`, `quest_complete`, timer chimes) respecting `preferences.soundEnabled`.
- **Vibration API (`triggerHaptic` in `src/services/programGenerator.ts`):** Tactile feedback on toggles and workout timers respecting `preferences.hapticsEnabled`.
- **Unit System (`src/services/programGenerator.ts`):** Global `kg` <-> `lbs` conversion helpers (`convertWeightValue`, `toLbsFromDisplay`, `formatWeight`) synced across Onboarding, Profile Settings, Progress, and Active Workout logging.

### 4. Android APK & PWA Integration
- **Android Packaging (`scripts/build_apk.py`):** Compiles `dist/` into `assets/www/`, builds `MainActivity.java` (fullscreen dark `#070B12` WebView with local storage, DOM storage, and vibration enabled), packages with `aapt`, compiles Dalvik bytecode with `dx`, aligns with `zipalign`, and signs with `apksigner`.
- **PWA Manifest (`public/manifest.webmanifest`):** Defines standalone display, portrait orientation, theme color `#070B12`, and app shortcuts (`Calisthenics Tree`, `Scholar Dungeon`).

---

## Data Interconnectivity Map

```text
OnboardingFlow (KYC & Gauge)
 ├──> HunterProfile (identity, targets, bottleneck, injuries, duration, rank)
 ├──> HunterAttributes (STR, END, VIT, INT, WIS, WIL + 8 secondary metrics)
 ├──> BiohackingMetrics (baseline sleep, stress, hydration, readiness %)
 ├──> CompetencyMilestone[] (auto-verifies matching Rank E/D physical standards)
 ├──> BodyMeasurementLog[] (Day-1 weight, body fat %, waist)
 ├──> Quest[] (tailored daily quests targeting #1 bottleneck & goals)
 └──> TrainingProgram (generated via programGenerator.ts using equipment & days)

ActiveWorkoutScreen ──> WorkoutSession[] ──> HunterStorage.addXp() ──> Level & Dashboard/Progress Charts
NutritionView       ──> DailyNutritionLog[] & ProgressPhoto[] ──> ProfileHubView Fuel Summary
BiohackingView      ──> BiohackingMetrics ──> DailySystemNotificationModal & HunterAICoachView
ScholarDungeonView + DemonsDisciplineView + GibborimProtocolView ──> INT / WIS / WIL & Competencies
RankAssessmentView  ──> Verifies Competencies ──> evaluateRankAdvancement() ──> Rank Promotion (E -> SS)
```

---

## Build, Dev & Android APK Commands

```bash
# Install dependencies
npm install

# Run full-stack dev server (Express + Vite middleware on port 3000)
npm run dev

# Type-check TypeScript
npm run lint

# Build web production bundle (dist/)
npm run build

# Build production web bundle + package & sign Android APK
# Outputs: public/shadow-ascension.apk and shadow-ascension.apk
npm run build:apk

# Start production server
npm start
```

### Environment Variables (`.env.example`)
- `GEMINI_API_KEY`: Server-side Google Gemini API key used by `server.ts` (`/api/gemini/*`). If omitted, all AI routes gracefully return localized fallback protocols.
- `PORT`: Server port (defaults to `3000`).
