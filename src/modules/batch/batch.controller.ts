import type { Request, Response } from "express";
import { ApiError } from "../../utils/ApiError";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createBatch,
  createBatchSchema,
  deleteBatch,
  getBatchById,
  listBatches,
  listOperatorBatches,
  updateBatch,
  updateBatchSchema,
  updateBatchStatus,
  updateBatchStatusSchema,
} from "./batch.service";

export const getBatches = asyncHandler(async (req: Request, res: Response) => {
  const result = await listBatches({
    search: typeof req.query.search === "string" ? req.query.search : undefined,
    category: typeof req.query.category === "string" ? req.query.category : undefined,
    district: typeof req.query.district === "string" ? req.query.district : undefined,
    status: typeof req.query.status === "string" ? req.query.status : undefined,
    sort: typeof req.query.sort === "string" ? req.query.sort : undefined,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 9,
    onlyAvailable: req.query.available === "true",
  });
  res.json({ ok: true, ...result });
});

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

export const changeBatchStatus = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  const parsed = updateBatchStatusSchema.parse(req.body);
  const result = await updateBatchStatus(
    String(req.params.id),
    req.user.email,
    parsed.status
  );
  res.json({
    ok: true,
    message: `Batch marked as ${parsed.status}`,
    batch: result.batch,
    modifiedOrders: result.modifiedOrders,
  });
});
