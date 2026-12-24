import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createCrop,
  createCropSchema,
  deleteCrop,
  listCrops,
  updateCrop,
  updateCropSchema,
} from "./crop.service";

export const getCrops = asyncHandler(async (req: Request, res: Response) => {
  const onlyActive = req.query.active === "true";
  const crops = await listCrops(onlyActive);
  res.json({ ok: true, crops });
});

export const addCrop = asyncHandler(async (req: Request, res: Response) => {
  const parsed = createCropSchema.parse(req.body);
  const crop = await createCrop(parsed);
  res.status(201).json({ ok: true, message: "Crop created", crop });
});

export const editCrop = asyncHandler(async (req: Request, res: Response) => {
  const parsed = updateCropSchema.parse(req.body);
  const crop = await updateCrop(String(req.params.id), parsed);
  res.json({ ok: true, message: "Crop updated", crop });
});

export const removeCrop = asyncHandler(async (req: Request, res: Response) => {
  await deleteCrop(String(req.params.id));
  res.json({ ok: true, message: "Crop deleted" });
});
