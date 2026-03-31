import { Router, type IRouter } from "express";
import healthRouter from "./health";
import resumeRouter from "./resume";
import jobsRouter from "./jobs";
import matchRouter from "./match";
import optimizeRouter from "./optimize";
import interviewRouter from "./interview";
import trackerRouter from "./tracker";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/resume", resumeRouter);
router.use("/jobs", jobsRouter);
router.use("/match", matchRouter);
router.use("/optimize", optimizeRouter);
router.use("/interview", interviewRouter);
router.use("/tracker", trackerRouter);
router.use("/dashboard", dashboardRouter);

export default router;
