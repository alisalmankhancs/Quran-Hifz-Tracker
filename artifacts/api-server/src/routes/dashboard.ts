/**
 * Dashboard routes — summary stats, weak areas, and streak.
 *
 * Routes:
 *   GET /dashboard/summary     → overall progress numbers
 *   GET /dashboard/weak-areas  → ayahs most often marked needs_review
 *   GET /dashboard/streak      → current/longest streak data
 */

import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, ayahsTable, streakTable } from "@workspace/db";
import {
  GetDashboardSummaryResponse,
  GetWeakAreasResponse,
  GetStreakResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

/**
 * GET /dashboard/summary
 *
 * Returns counts by status and a percentage of memorized ayahs.
 */
router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const allAyahs = await db.select().from(ayahsTable);

  const total = allAyahs.length;
  const memorized = allAyahs.filter((a) => a.status === "memorized").length;
  const memorizing = allAyahs.filter((a) => a.status === "memorizing").length;
  const needsReview = allAyahs.filter((a) => a.status === "needs_review").length;
  const notStarted = allAyahs.filter((a) => a.status === "not_started").length;

  // Count how many are due for review right now
  const now = new Date();
  const dueToday = allAyahs.filter((a) => {
    if (a.status === "needs_review") return true;
    if (a.status === "not_started") return false;
    if (!a.nextReviewAt) return a.status === "memorizing" || a.status === "memorized";
    return a.nextReviewAt <= now;
  }).length;

  const percentComplete = total > 0 ? Math.round((memorized / total) * 100) : 0;

  res.json(
    GetDashboardSummaryResponse.parse({
      totalTracked: total,
      totalMemorized: memorized,
      totalMemorizing: memorizing,
      totalNeedsReview: needsReview,
      totalNotStarted: notStarted,
      dueToday,
      percentComplete,
    })
  );
});

/**
 * GET /dashboard/weak-areas
 *
 * Returns the top 10 ayahs that have been marked "needs_review" most often.
 * These are the ones the user struggles with most.
 */
router.get("/dashboard/weak-areas", async (_req, res): Promise<void> => {
  const weak = await db
    .select()
    .from(ayahsTable)
    .where(eq(ayahsTable.status, "needs_review"))
    .orderBy(desc(ayahsTable.needsReviewCount))
    .limit(10);

  // Also include historically weak ayahs (high needsReviewCount even if now memorized)
  const historical = await db
    .select()
    .from(ayahsTable)
    .orderBy(desc(ayahsTable.needsReviewCount))
    .limit(10);

  // Merge: prioritize currently needs_review, then historically difficult
  const seen = new Set(weak.map((a) => a.id));
  const combined = [
    ...weak,
    ...historical.filter((a) => !seen.has(a.id) && a.needsReviewCount > 0),
  ].slice(0, 10);

  res.json(GetWeakAreasResponse.parse(combined));
});

/**
 * GET /dashboard/streak
 *
 * Returns the user's current and longest streak, and whether they've
 * reviewed today.
 */
router.get("/dashboard/streak", async (_req, res): Promise<void> => {
  const [streak] = await db.select().from(streakTable).limit(1);

  const today = new Date().toISOString().slice(0, 10);
  const reviewedToday = streak?.lastReviewDate === today;

  res.json(
    GetStreakResponse.parse({
      currentStreak: streak?.currentStreak ?? 0,
      longestStreak: streak?.longestStreak ?? 0,
      lastReviewDate: streak?.lastReviewDate ?? null,
      reviewedToday,
    })
  );
});

export default router;
