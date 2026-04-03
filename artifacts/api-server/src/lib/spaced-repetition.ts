/**
 * Spaced Repetition (SM-2 inspired algorithm)
 *
 * The SM-2 algorithm calculates when an ayah should next be reviewed based on
 * how well the user recalled it. The better the recall, the longer the gap
 * before the next review. Poor recall resets the interval.
 *
 * Review results:
 *   "good"  → recalled with no difficulty → increase interval
 *   "hard"  → recalled with difficulty → small increase or stay same
 *   "forgot" → could not recall → reset interval to 1 day, mark needs_review
 */

export type ReviewResult = "good" | "hard" | "forgot";

export interface SpacedRepetitionUpdate {
  // New status after review
  status: "memorized" | "memorizing" | "needs_review";
  // New ease factor (stored as integer, divide by 100 to get float)
  easeFactor: number;
  // Number of days until next review
  intervalDays: number;
  // Exact timestamp for next review
  nextReviewAt: Date;
  // Increment for needs_review_count (1 if forgot, 0 otherwise)
  needsReviewIncrement: number;
}

const MIN_EASE_FACTOR = 130; // 1.3 minimum (stored * 100)

/**
 * Calculate the next review schedule for an ayah based on review result.
 *
 * @param result - How well the user recalled the ayah
 * @param currentEaseFactor - Current ease factor (stored as integer, e.g. 250 = 2.5)
 * @param currentInterval - Current interval in days
 * @param reviewCount - How many times reviewed so far
 */
export function calculateNextReview(
  result: ReviewResult,
  currentEaseFactor: number,
  currentInterval: number,
  reviewCount: number
): SpacedRepetitionUpdate {
  const now = new Date();
  let newEaseFactor = currentEaseFactor;
  let newInterval = currentInterval;
  let status: "memorized" | "memorizing" | "needs_review";
  let needsReviewIncrement = 0;

  if (result === "forgot") {
    // Reset: user could not recall — go back to start
    newInterval = 1;
    newEaseFactor = Math.max(MIN_EASE_FACTOR, currentEaseFactor - 20);
    status = "needs_review";
    needsReviewIncrement = 1;
  } else if (result === "hard") {
    // Partial recall: keep interval short, slight ease reduction
    newInterval = Math.max(1, Math.ceil(currentInterval * 1.2));
    newEaseFactor = Math.max(MIN_EASE_FACTOR, currentEaseFactor - 15);
    status = reviewCount >= 3 ? "memorizing" : "memorizing";
  } else {
    // Good recall: apply SM-2 formula
    if (reviewCount === 0) {
      newInterval = 1;
    } else if (reviewCount === 1) {
      newInterval = 6;
    } else {
      // SM-2: new interval = previous interval * ease factor
      newInterval = Math.ceil(currentInterval * (newEaseFactor / 100));
    }
    // Ease factor increases slightly with each good recall
    newEaseFactor = Math.min(350, currentEaseFactor + 10);
    // After 3+ good reviews with a decent interval, mark as memorized
    status = reviewCount >= 2 && newInterval >= 6 ? "memorized" : "memorizing";
  }

  // Cap interval at 180 days (6 months max gap between reviews)
  newInterval = Math.min(newInterval, 180);

  // Schedule the next review
  const nextReviewAt = new Date(now);
  nextReviewAt.setDate(nextReviewAt.getDate() + newInterval);

  return {
    status,
    easeFactor: newEaseFactor,
    intervalDays: newInterval,
    nextReviewAt,
    needsReviewIncrement,
  };
}
