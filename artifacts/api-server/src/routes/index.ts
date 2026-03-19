import { Router, type IRouter } from "express";
import healthRouter from "./health";
import topicsRouter from "./topics";
import progressRouter from "./progress";
import quizRouter from "./quiz";
import aiRouter from "./ai.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(topicsRouter);
router.use(progressRouter);
router.use(quizRouter);
router.use(aiRouter);

export default router;
