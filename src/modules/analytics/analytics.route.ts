import { Router } from "express";
import { verifyAdmin, verifyOperator, verifyToken } from "../../middlewares/auth";
import { adminStats, operatorStats } from "./analytics.controller";

const analyticsRouter = Router();

analyticsRouter.get("/operator/stats", verifyToken, verifyOperator, operatorStats);
analyticsRouter.get("/admin/stats", verifyToken, verifyAdmin, adminStats);

export default analyticsRouter;
