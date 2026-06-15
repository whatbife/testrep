import { Router, type IRouter } from "express";
import healthRouter from "./health";
import cropsRouter from "./crops";
import plotsRouter from "./plots";
import recommendationsRouter from "./recommendations";
import locationRouter from "./location";

const router: IRouter = Router();

router.use(healthRouter);
router.use(cropsRouter);
router.use(plotsRouter);
router.use(recommendationsRouter);
router.use(locationRouter);

export default router;
