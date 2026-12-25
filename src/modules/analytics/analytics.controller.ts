import type { Request, Response } from "express";
import { ApiError } from "../../utils/ApiError";
import { asyncHandler } from "../../utils/asyncHandler";
import { getAdminAnalytics, getOperatorAnalytics } from "./analytics.service";

export const operatorStats = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  const stats = await getOperatorAnalytics(req.user.email);
  res.json({ ok: true, stats });
});

export const adminStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await getAdminAnalytics();
  res.json({ ok: true, stats });
});
