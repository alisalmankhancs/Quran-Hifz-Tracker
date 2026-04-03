import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Defines the four possible memorization states for each ayah
export type AyahStatus = "not_started" | "memorizing" | "memorized" | "needs_review";

// Main table that stores each tracked ayah and its memorization progress
export const ayahsTable = pgTable("ayahs", {
  id: serial("id").primaryKey(),
  surahNumber: integer("surah_number").notNull(),
  surahName: text("surah_name").notNull(),
  ayahNumber: integer("ayah_number").notNull(),
  // Current memorization status
  status: text("status").notNull().default("not_started"),
  // How many times this ayah has been reviewed total
  reviewCount: integer("review_count").notNull().default(0),
  // How many times the user marked it "needs_review" — used for weak areas
  needsReviewCount: integer("needs_review_count").notNull().default(0),
  // Spaced repetition: the interval multiplier (SM-2 algorithm)
  easeFactor: integer("ease_factor").notNull().default(250), // stored as 250 = 2.5
  // Spaced repetition: days until next review
  intervalDays: integer("interval_days").notNull().default(1),
  // When to show this ayah next for review (null = not yet scheduled)
  nextReviewAt: timestamp("next_review_at", { withTimezone: true }),
  // Last time the user actually reviewed this ayah
  lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAyahSchema = createInsertSchema(ayahsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertAyah = z.infer<typeof insertAyahSchema>;
export type Ayah = typeof ayahsTable.$inferSelect;
