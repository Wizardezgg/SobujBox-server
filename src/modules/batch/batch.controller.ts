import type { Request, Response } from "express";
import { ApiError } from "../../utils/ApiError";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createBatch,
  createBatchSchema,
  deleteBatch,
  getBatchById,
  listOperatorBatches,
  updateBatch,
  updateBatchSchema,
} from "./batch.service";

export const getSingleBatch = asyncHandler(async (req: Request, res: Response) => {
  const batch = await getBatchById(String(req.params.id));
  res.json({ ok: true, batch });
});

export const getMyBatches = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  const batches = await listOperatorBatches(req.user.email);
  res.json({ ok: true, batches });
});

export const addBatch = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  const parsed = createBatchSchema.parse(req.body);
  const batch = await createBatch(parsed, {
    email: req.user.email,
    name: req.user.name,
    farmName: req.user.farmName,
  });
  res.status(201).json({ ok: true, message: "Batch created", batch });
});

export const editBatch = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  const parsed = updateBatchSchema.parse(req.body);
  const batch = await updateBatch(String(req.params.id), req.user.email, parsed);
  res.json({ ok: true, message: "Batch updated", batch });
});

export const removeBatch = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  await deleteBatch(String(req.params.id), req.user.email);
  res.json({ ok: true, message: "Batch deleted" });
});
