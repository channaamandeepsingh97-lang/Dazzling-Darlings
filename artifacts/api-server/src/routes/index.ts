import { Router, type IRouter } from "express";
import healthRouter from "./health";
import storefrontRouter from "./storefront";
import mediaRouter from "./media";
import reviewsRouter from "./reviews";

const router: IRouter = Router();

router.use(healthRouter);
router.use(storefrontRouter);
router.use(mediaRouter);
router.use(reviewsRouter);

export default router;
