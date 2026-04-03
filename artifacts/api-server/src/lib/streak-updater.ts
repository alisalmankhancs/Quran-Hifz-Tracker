/**
 * Streak Updater
 *
 * Manages the user's daily review streak. A streak increments when the user
 * reviews at least one ayah on consecutive calendar days. Missing a day resets
 * the streak to 1 (starting fresh from today).
 */

import { db, streakTable } from "@workspace/db";
import { eq } from "drizzle-orm";

/**
 * Call this after every review session to update the user's streak.
 */
export async function updateStreak(): Promise<void> {
  const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"

  // Fetch or initialize the single streak row
  const [existing] = await db.select().from(streakTable).limit(1);

  if (!existing) {
    // First-ever review — create the streak record
    await db.insert(streakTable).values({
      currentStreak: 1,
      longestStreak: 1,
      lastReviewDate: today,
      updatedAt: new Date(),
    });
    return;
  }

  const last = existing.lastReviewDate;

  if (last === today) {
    // Already reviewed today — nothing to update
    return;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  let newStreak: number;
  if (last === yesterdayStr) {
    // Reviewed yesterday → extend streak
    newStreak = existing.currentStreak + 1;
  } else {
    // Gap in reviews → reset streak to 1 (new streak starts today)
    newStreak = 1;
  }

  const newLongest = Math.max(newStreak, existing.longestStreak);

  await db
    .update(streakTable)
    .set({
      currentStreak: newStreak,
      longestStreak: newLongest,
      lastReviewDate: today,
      updatedAt: new Date(),
    })
    .where(eq(streakTable.id, existing.id));
}
