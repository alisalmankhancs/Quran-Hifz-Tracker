import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ayahsRouter from "./ayahs";
import reviewRouter from "./review";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(ayahsRouter);
router.use(reviewRouter);
router.use(dashboardRouter);

export default router;
