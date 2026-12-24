import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "../../config/db";
import { CROP_CATEGORIES } from "../../constants/categories";
import { ApiError } from "../../utils/ApiError";
import { Crop } from "./crop.model";

export const createCropSchema = z.object({
  name: z.string().min(2, "Crop name is required").max(80),
  category: z.enum(CROP_CATEGORIES),
  image: z.string().url("Valid image URL is required"),
  season: z.string().min(2, "Season is required").max(60),
  description: z.string().max(400).optional(),
  isActive: z.boolean().optional(),
});

export const updateCropSchema = createCropSchema.partial();

export async function listCrops(onlyActive = false) {
  await connectDB();
  const filter = onlyActive ? { isActive: true } : {};
  return Crop.find(filter).sort({ name: 1 });
}

export async function createCrop(input: z.infer<typeof createCropSchema>) {
  await connectDB();
  return Crop.create({
    ...input,
    name: input.name.trim(),
    season: input.season.trim(),
    description: input.description?.trim() ?? "",
  });
}

export async function updateCrop(id: string, input: z.infer<typeof updateCropSchema>) {
  await connectDB();
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid crop ID");
  }
  const updated = await Crop.findByIdAndUpdate(id, { $set: input }, { new: true });
  if (!updated) {
    throw new ApiError(404, "Crop not found");
  }
  return updated;
}

export async function deleteCrop(id: string) {
  await connectDB();
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid crop ID");
  }

  // Business rule: a crop used by any batch cannot be deleted (only deactivated).
  const batchesCollection = mongoose.connection.collection("batches");
  const usedCount = await batchesCollection.countDocuments({
    cropId: new mongoose.Types.ObjectId(id),
  });
  if (usedCount > 0) {
    throw new ApiError(
      409,
      "This crop is used by an existing harvest batch and cannot be deleted. Deactivate it instead."
    );
  }

  const deleted = await Crop.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, "Crop not found");
  }
  return deleted;
}
