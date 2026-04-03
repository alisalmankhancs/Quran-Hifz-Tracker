# HifzTracker

**A cognitive optimization system for Quran memorization, powered by spaced repetition.**

---

## What It Is

HifzTracker applies the science of memory consolidation to the ancient practice of Quran memorization (*hifz*). Instead of reviewing ayahs on a fixed schedule — or worse, reviewing everything every day — it builds a personalized model of your memory and surfaces each ayah at the precise moment you are most likely to forget it.

The result: deeper retention with less time spent reviewing.

---

## The Science Behind It

Human memory follows a predictable decay curve (Ebbinghaus, 1885). Without reinforcement, most information is lost within 24 hours. But each successful recall at the right moment extends the retention window exponentially — a phenomenon known as the **spacing effect**.

HifzTracker implements an **SM-2-inspired spaced repetition algorithm**:

1. Each ayah starts with a short review interval (1 day).
2. After each review, the interval adjusts based on your recall quality:
   - **Good** → interval multiplied by the ease factor (grows over time)
   - **Hard** → interval grows slowly, ease factor decreases slightly
   - **Forgot** → interval resets to 1 day, ayah is flagged as a weak area
3. An *ease factor* (ranging from 1.3× to 3.5×) is tracked per ayah, modeling how naturally that specific ayah sticks in your memory.
4. Over time, ayahs you know well are reviewed monthly. Ayahs you struggle with stay in your daily queue until they consolidate.

This mirrors the approach used in systems like Anki and SuperMemo, applied specifically to the structure of the Quran.

---

## Features

### Ayah-Level Tracking
- Select any Surah and add an ayah range to your tracker in seconds
- Mark each ayah with one of four states: **Not Started**, **Memorizing**, **Memorized**, **Needs Review**
- All 114 Surahs pre-loaded with correct ayah counts

### Spaced Repetition Review Engine
- Daily review queue automatically populated based on your personal schedule
- "Needs Review" ayahs are always prioritized in the queue
- Memorized ayahs decay back toward review if left too long
- Each session updates intervals and ease factors in real time

### Progress Dashboard
- Total ayahs memorized, in progress, and due today
- **Current streak** — consecutive days with at least one review
- **Weak areas** — ayahs most frequently marked as forgotten, surfaced for targeted work
- Overall completion percentage across all tracked ayahs

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React)                  │
│  Dashboard · Track Progress · Daily Review          │
└────────────────────────┬────────────────────────────┘
                         │ REST API (/api)
┌────────────────────────▼────────────────────────────┐
│               Backend (Node.js + Express 5)          │
│  Ayah CRUD · Review Engine · Dashboard Aggregates   │
└────────────────────────┬────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────┐
│              PostgreSQL (via Drizzle ORM)            │
│  ayahs · streak                                     │
└─────────────────────────────────────────────────────┘
```

**Stack:**
- **Frontend:** React + Vite + Tailwind CSS + shadcn/ui
- **Backend:** Node.js + Express 5 + TypeScript
- **Database:** PostgreSQL + Drizzle ORM
- **API Contract:** OpenAPI spec → Orval codegen (React Query hooks + Zod validators)
- **Monorepo:** pnpm workspaces

---

## Project Structure

```
artifacts/
  hifz-tracker/          # React frontend
    src/pages/
      dashboard.tsx      # Progress overview
      track.tsx          # Ayah tracker
      review.tsx         # Daily review session
    src/lib/
      surahs.ts          # All 114 Surahs with ayah counts

  api-server/
    src/routes/
      ayahs.ts           # CRUD for tracked ayahs
      review.ts          # /review/due + /review/record
      dashboard.ts       # Summary, streak, weak areas
    src/lib/
      spaced-repetition.ts  # SM-2 algorithm
      streak-updater.ts     # Daily streak logic

lib/
  db/src/schema/
    ayahs.ts             # Ayah table (with SRS fields)
    streak.ts            # Single-row streak table
  api-spec/
    openapi.yaml         # API contract (source of truth)
```

---

## Running Locally

**Prerequisites:** Node.js 20+, pnpm, PostgreSQL

```bash
# Install dependencies
pnpm install

# Push database schema
pnpm --filter @workspace/db run push

# Start the API server
pnpm --filter @workspace/api-server run dev

# Start the frontend (in a separate terminal)
pnpm --filter @workspace/hifz-tracker run dev
```

After starting, open `http://localhost` in your browser.

**Regenerating API types** (after editing `lib/api-spec/openapi.yaml`):
```bash
pnpm --filter @workspace/api-spec run codegen
```

---

## The Cognitive Model in Practice

| Review Result | What It Signals | Algorithm Response |
|---|---|---|
| **Good** | Recalled without difficulty | Interval × ease factor; ease factor +0.1 |
| **Hard** | Recalled with effort | Interval × 1.2; ease factor −0.15 |
| **Forgot** | Could not recall | Interval resets to 1 day; ease factor −0.2; flagged |

An ayah transitions from **Memorizing → Memorized** once it has been recalled correctly 3+ times with an interval of 6+ days — meaning it has survived multiple consolidation windows, not just short-term retention.

Forgotten ayahs never disappear from your tracker. They resurface daily until they consolidate, ensuring no ayah silently slips away.

---

## Potential Extensions

1. **Predictive difficulty modeling** — Use review history to predict which Surahs and ayah positions (opening, closing, transitions) are structurally harder to retain, and pre-emptively increase review frequency for similar patterns.

2. **Audio-assisted recall** — Integrate a Quran audio API (e.g. EveryAyah) to play the ayah after the user rates their recall, reinforcing phonetic memory alongside visual recognition.

3. **Retention analytics** — Plot per-ayah retention curves over time, showing how each ayah's memory trace has strengthened (or weakened) across sessions — making the invisible process of memorization visible.

---

*Built with the conviction that the tools we use to learn sacred knowledge should be as rigorous as the knowledge itself.*
