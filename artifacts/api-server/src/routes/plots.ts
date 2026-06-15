import { Router, type IRouter } from "express";
import { db, plotsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreatePlotBody,
  GetPlotParams,
  GetPlotResponse,
  UpdatePlotParams,
  UpdatePlotBody,
  UpdatePlotResponse,
  DeletePlotParams,
  ListPlotsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/plots", async (_req, res): Promise<void> => {
  const plots = await db.select().from(plotsTable).orderBy(plotsTable.createdAt);
  res.json(ListPlotsResponse.parse(plots));
});

router.post("/plots", async (req, res): Promise<void> => {
  const parsed = CreatePlotBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [plot] = await db
    .insert(plotsTable)
    .values({
      name: parsed.data.name,
      area: parsed.data.area ?? null,
      conditions: parsed.data.conditions as Record<string, unknown>,
    })
    .returning();

  res.status(201).json(GetPlotResponse.parse(plot));
});

router.get("/plots/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetPlotParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [plot] = await db.select().from(plotsTable).where(eq(plotsTable.id, params.data.id));
  if (!plot) {
    res.status(404).json({ error: "Parcela não encontrada" });
    return;
  }

  res.json(GetPlotResponse.parse(plot));
});

router.patch("/plots/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdatePlotParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdatePlotBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.area !== undefined) updateData.area = parsed.data.area;
  if (parsed.data.conditions !== undefined) updateData.conditions = parsed.data.conditions;

  const [plot] = await db
    .update(plotsTable)
    .set(updateData)
    .where(eq(plotsTable.id, params.data.id))
    .returning();

  if (!plot) {
    res.status(404).json({ error: "Parcela não encontrada" });
    return;
  }

  res.json(UpdatePlotResponse.parse(plot));
});

router.delete("/plots/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeletePlotParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [plot] = await db
    .delete(plotsTable)
    .where(eq(plotsTable.id, params.data.id))
    .returning();

  if (!plot) {
    res.status(404).json({ error: "Parcela não encontrada" });
    return;
  }

  res.sendStatus(204);
});

export default router;
