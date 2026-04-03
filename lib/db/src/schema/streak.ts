import { pgTable, serial, integer, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Tracks the user's daily review activity for streak calculation
export const streakTable = pgTable("streak", {
  id: serial("id").primaryKey(),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  // The date of the last review session (date-only, no time)
  lastReviewDate: date("last_review_date"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStreakSchema = createInsertSchema(streakTable).omit({ id: true });
export type InsertStreak = z.infer<typeof insertStreakSchema>;
export type Streak = typeof streakTable.$inferSelect;
