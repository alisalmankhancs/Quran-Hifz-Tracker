/**
 * Ayah routes — CRUD for tracking individual ayah memorization progress.
 *
 * Routes:
 *   GET    /ayahs          → list all tracked ayahs
 *   POST   /ayahs          → add a single ayah to track
 *   GET    /ayahs/:id      → get one ayah
 *   PATCH  /ayahs/:id      → update ayah status
 *   DELETE /ayahs/:id      → remove ayah from tracking
 *   POST   /ayahs/bulk     → bulk-add a surah range
 */

import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ayahsTable } from "@workspace/db";
import {
  ListAyahsResponse,
  CreateAyahBody,
  GetAyahParams,
  GetAyahResponse,
  UpdateAyahParams,
  UpdateAyahBody,
  UpdateAyahResponse,
  DeleteAyahParams,
  BulkCreateAyahsBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

// GET /ayahs — list all ayahs ordered by surah + ayah number
router.get("/ayahs", async (_req, res): Promise<void> => {
  const ayahs = await db
    .select()
    .from(ayahsTable)
    .orderBy(ayahsTable.surahNumber, ayahsTable.ayahNumber);
  res.json(ListAyahsResponse.parse(ayahs));
});

// POST /ayahs/bulk — add a range of ayahs for a given surah
// This must come BEFORE /ayahs/:id so Express 5 doesn't match "bulk" as an id
router.post("/ayahs/bulk", async (req, res): Promise<void> => {
  const parsed = BulkCreateAyahsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { surahNumber, surahName, startAyah, endAyah } = parsed.data;

  if (startAyah > endAyah) {
    res.status(400).json({ error: "startAyah must be <= endAyah" });
    return;
  }

  // Build insert rows for the range, skipping any that already exist
  const existing = await db
    .select({ ayahNumber: ayahsTable.ayahNumber })
    .from(ayahsTable)
    .where(eq(ayahsTable.surahNumber, surahNumber));

  const existingSet = new Set(existing.map((r) => r.ayahNumber));

  const rows = [];
  for (let n = startAyah; n <= endAyah; n++) {
    if (!existingSet.has(n)) {
      rows.push({
        surahNumber,
        surahName,
        ayahNumber: n,
        status: "not_started" as const,
        reviewCount: 0,
        needsReviewCount: 0,
        easeFactor: 250,
        intervalDays: 1,
      });
    }
  }

  if (rows.length === 0) {
    // All ayahs in range already tracked — return existing ones
    const ayahs = await db
      .select()
      .from(ayahsTable)
      .where(eq(ayahsTable.surahNumber, surahNumber))
      .orderBy(ayahsTable.ayahNumber);
    res.status(201).json(ayahs);
    return;
  }

  const created = await db.insert(ayahsTable).values(rows).returning();
  res.status(201).json(created);
});

// POST /ayahs — add a single ayah
router.post("/ayahs", async (req, res): Promise<void> => {
  const parsed = CreateAyahBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ayah] = await db
    .insert(ayahsTable)
    .values({
      ...parsed.data,
      status: parsed.data.status ?? "not_started",
      reviewCount: 0,
      needsReviewCount: 0,
      easeFactor: 250,
      intervalDays: 1,
    })
    .returning();

  res.status(201).json(GetAyahResponse.parse(ayah));
});

// GET /ayahs/:id — fetch a single ayah
router.get("/ayahs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetAyahParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [ayah] = await db
    .select()
    .from(ayahsTable)
    .where(eq(ayahsTable.id, params.data.id));

  if (!ayah) {
    res.status(404).json({ error: "Ayah not found" });
    return;
  }

  res.json(GetAyahResponse.parse(ayah));
});

// PATCH /ayahs/:id — update the status of a tracked ayah
router.patch("/ayahs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateAyahParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateAyahBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ayah] = await db
    .update(ayahsTable)
    .set(parsed.data)
    .where(eq(ayahsTable.id, params.data.id))
    .returning();

  if (!ayah) {
    res.status(404).json({ error: "Ayah not found" });
    return;
  }

  res.json(UpdateAyahResponse.parse(ayah));
});

// DELETE /ayahs/:id — remove an ayah from tracking
router.delete("/ayahs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteAyahParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(ayahsTable)
    .where(eq(ayahsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Ayah not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
