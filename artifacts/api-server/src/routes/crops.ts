import { Router, type IRouter } from "express";
import { db, cropsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GetCropParams, ListCropsResponse, GetCropResponse, GetCropStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/crops", async (_req, res): Promise<void> => {
  const crops = await db.select().from(cropsTable).orderBy(cropsTable.name);
  res.json(ListCropsResponse.parse(crops));
});

router.get("/crops/stats", async (_req, res): Promise<void> => {
  const crops = await db.select().from(cropsTable);
  const typeMap: Record<string, { count: number; topName: string; topId: number }> = {};

  for (const crop of crops) {
    if (!typeMap[crop.type]) {
      typeMap[crop.type] = { count: 0, topName: crop.name, topId: crop.id };
    }
    typeMap[crop.type].count++;
  }

  const stats = Object.entries(typeMap).map(([type, data]) => ({
    type,
    count: data.count,
    topCrop: data.topName,
  }));

  res.json(GetCropStatsResponse.parse(stats));
});

router.get("/crops/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetCropParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [crop] = await db.select().from(cropsTable).where(eq(cropsTable.id, params.data.id));
  if (!crop) {
    res.status(404).json({ error: "Cultura não encontrada" });
    return;
  }

  res.json(GetCropResponse.parse(crop));
});

export default router;
