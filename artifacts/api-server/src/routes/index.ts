import { Router, type IRouter } from "express";
import healthRouter from "./health";
import cropsRouter from "./crops";
import plotsRouter from "./plots";
import recommendationsRouter from "./recommendations";

const router: IRouter = Router();

router.use(healthRouter);
router.use(cropsRouter);
router.use(plotsRouter);
router.use(recommendationsRouter);

export default router;
