# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui + Framer Motion

## Artifacts

### HifzTracker (`artifacts/hifz-tracker`)
- Quran memorization (hifz) tracker
- Preview path: `/`
- React + Vite frontend
- Pages: Dashboard (`/`), Track Progress (`/track`), Daily Review (`/review`)

### API Server (`artifacts/api-server`)
- Express 5 backend serving `/api`
- Routes: ayahs CRUD, spaced repetition review, dashboard stats

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Database Schema

- **ayahs** — each tracked ayah with status, spaced repetition fields (easeFactor, intervalDays, nextReviewAt)
- **streak** — single-row table tracking daily review streak

## Spaced Repetition

SM-2-inspired algorithm in `artifacts/api-server/src/lib/spaced-repetition.ts`.
- "good" → interval increases (SM-2 formula), ease factor +10
- "hard" → interval increases slightly, ease factor -15
- "forgot" → interval resets to 1 day, marked needs_review

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
