/**
 * Review routes — spaced repetition review session.
 *
 * Routes:
 *   GET  /review/due      → return ayahs due for review today
 *   POST /review/record   → record a review result, update schedule
 */

import { Router, type IRouter } from "express";
import { eq, and, or, lte, isNull, desc } from "drizzle-orm";
import { db, ayahsTable } from "@workspace/db";
import { RecordReviewBody, RecordReviewResponse } from "@workspace/api-zod";
import { calculateNextReview, type ReviewResult } from "../lib/spaced-repetition";
import { updateStreak } from "../lib/streak-updater";

const router: IRouter = Router();

/**
 * GET /review/due
 *
 * Returns ayahs that need reviewing today. An ayah is due if:
 *   - Its status is "needs_review" (should always be shown)
 *   - OR its status is "memorizing" or "memorized" AND nextReviewAt <= now
 *   - OR it has been tracked but never reviewed (nextReviewAt is null) and
 *     status is "memorizing" or "memorized"
 *
 * Results are capped at 20 per session to keep sessions manageable.
 */
router.get("/review/due", async (_req, res): Promise<void> => {
  const now = new Date();

  // Priority 1: needs_review (always show these first)
  const needsReview = await db
    .select()
    .from(ayahsTable)
    .where(eq(ayahsTable.status, "needs_review"))
    .orderBy(ayahsTable.needsReviewCount) // hardest first (highest count)
    .limit(10);

  // Priority 2: memorizing/memorized ayahs where review is due today
  const dueBySchedule = await db
    .select()
    .from(ayahsTable)
    .where(
      and(
        or(
          eq(ayahsTable.status, "memorizing"),
          eq(ayahsTable.status, "memorized")
        ),
        or(
          lte(ayahsTable.nextReviewAt, now),
          isNull(ayahsTable.nextReviewAt)
        )
      )
    )
    .orderBy(ayahsTable.nextReviewAt)
    .limit(10);

  // Deduplicate (a "needs_review" might also be in the schedule query)
  const seen = new Set(needsReview.map((a) => a.id));
  const combined = [
    ...needsReview,
    ...dueBySchedule.filter((a) => !seen.has(a.id)),
  ].slice(0, 20);

  res.json(combined);
});

/**
 * POST /review/record
 *
 * Records a review result for one ayah and updates its schedule.
 * Also updates the daily streak.
 */
router.post("/review/record", async (req, res): Promise<void> => {
  const parsed = RecordReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { ayahId, result } = parsed.data;

  // Load the current ayah
  const [ayah] = await db
    .select()
    .from(ayahsTable)
    .where(eq(ayahsTable.id, ayahId));

  if (!ayah) {
    res.status(404).json({ error: "Ayah not found" });
    return;
  }

  // Apply spaced repetition algorithm
  const update = calculateNextReview(
    result as ReviewResult,
    ayah.easeFactor,
    ayah.intervalDays,
    ayah.reviewCount
  );

  // Persist the updated schedule
  const [updated] = await db
    .update(ayahsTable)
    .set({
      status: update.status,
      easeFactor: update.easeFactor,
      intervalDays: update.intervalDays,
      nextReviewAt: update.nextReviewAt,
      lastReviewedAt: new Date(),
      reviewCount: ayah.reviewCount + 1,
      needsReviewCount: ayah.needsReviewCount + update.needsReviewIncrement,
    })
    .where(eq(ayahsTable.id, ayahId))
    .returning();

  // Update the user's daily streak
  await updateStreak();

  res.json(RecordReviewResponse.parse(updated));
});

export default router;
