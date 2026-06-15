import { Router, type IRouter } from "express";
import { db, recommendationsTable, cropsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  CreateRecommendationBody,
  GetRecommendationParams,
  GetRecommendationResponse,
  DeleteRecommendationParams,
  ListRecommendationsResponse,
  GetRecommendationSummaryResponse,
} from "@workspace/api-zod";
import { computeRecommendations } from "../lib/engine";

const router: IRouter = Router();

router.get("/recommendations/summary", async (_req, res): Promise<void> => {
  const recs = await db.select().from(recommendationsTable);
  const totalRecommendations = recs.length;

  const cropCounts: Record<string, { count: number; totalScore: number }> = {};
  let highFireRisk = 0;
  let renPlots = 0;
  let reaPlots = 0;
  let irrigatedPlots = 0;

  for (const rec of recs) {
    const conditions = rec.conditions as Record<string, unknown>;
    if (conditions.fireRisk === "alto" || conditions.fireRisk === "muito_alto") highFireRisk++;
    if (conditions.ren) renPlots++;
    if (conditions.rea) reaPlots++;
    if (conditions.irrigationAvailable) irrigatedPlots++;

    const results = rec.results as Array<{ crop: { name: string }; score: number }>;
    for (const r of results.slice(0, 5)) {
      const cropName = r.crop?.name ?? "Desconhecida";
      if (!cropCounts[cropName]) cropCounts[cropName] = { count: 0, totalScore: 0 };
      cropCounts[cropName].count++;
      cropCounts[cropName].totalScore += r.score;
    }
  }

  const topCrops = Object.entries(cropCounts)
    .map(([cropName, data]) => ({
      cropName,
      recommendationCount: data.count,
      avgScore: Math.round(data.totalScore / data.count),
    }))
    .sort((a, b) => b.recommendationCount - a.recommendationCount)
    .slice(0, 5);

  const summary = {
    totalRecommendations,
    topCrops,
    constraintFrequency: { highFireRisk, renPlots, reaPlots, irrigatedPlots },
  };

  res.json(GetRecommendationSummaryResponse.parse(summary));
});

router.get("/recommendations", async (_req, res): Promise<void> => {
  const recs = await db
    .select()
    .from(recommendationsTable)
    .orderBy(desc(recommendationsTable.createdAt));
  res.json(ListRecommendationsResponse.parse(recs));
});

router.post("/recommendations", async (req, res): Promise<void> => {
  const parsed = CreateRecommendationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const crops = await db.select().from(cropsTable);
  const conditions = parsed.data.conditions as Parameters<typeof computeRecommendations>[1];
  const results = computeRecommendations(crops, conditions);

  const [rec] = await db
    .insert(recommendationsTable)
    .values({
      plotId: parsed.data.plotId ?? null,
      plotName: parsed.data.plotName ?? null,
      conditions: parsed.data.conditions as Record<string, unknown>,
      results: results as unknown[],
    })
    .returning();

  res.status(201).json(GetRecommendationResponse.parse(rec));
});

router.get("/recommendations/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetRecommendationParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [rec] = await db
    .select()
    .from(recommendationsTable)
    .where(eq(recommendationsTable.id, params.data.id));

  if (!rec) {
    res.status(404).json({ error: "Recomendação não encontrada" });
    return;
  }

  res.json(GetRecommendationResponse.parse(rec));
});

router.delete("/recommendations/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteRecommendationParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [rec] = await db
    .delete(recommendationsTable)
    .where(eq(recommendationsTable.id, params.data.id))
    .returning();

  if (!rec) {
    res.status(404).json({ error: "Recomendação não encontrada" });
    return;
  }

  res.sendStatus(204);
});

export default router;
