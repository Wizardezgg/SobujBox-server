import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "../../config/db";
import { BANGLADESH_DISTRICTS } from "../../constants/districts";
import { ApiError } from "../../utils/ApiError";
import { Crop } from "../crop/crop.model";
import { BATCH_STATUSES, Batch, type BatchStatus } from "./batch.model";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface ListBatchesParams {
  search?: string;
  category?: string;
  district?: string;
  status?: string;
  sort?: string;
  page?: number;
  limit?: number;
  onlyAvailable?: boolean;
}

/**
 * Challenges 1 & 3: Server-side search, filter, sort, and pagination via MongoDB.
 */
export async function listBatches(params: ListBatchesParams) {
  await connectDB();

  const query: Record<string, unknown> = {};

  if (params.status && params.status !== "all") {
    if ((BATCH_STATUSES as readonly string[]).includes(params.status)) {
      query.status = params.status as BatchStatus;
    }
  } else if (!params.status) {
    query.status = "open";
  }

  if (params.onlyAvailable) {
    query.availableKg = { $gt: 0 };
  }

  if (params.category) {
    query.category = params.category;
  }

  if (params.district) {
    query.district = params.district;
  }

  if (params.search && params.search.trim()) {
    const safe = escapeRegex(params.search.trim());
    query.$or = [
      { title: { $regex: safe, $options: "i" } },
      { cropName: { $regex: safe, $options: "i" } },
    ];
  }

  let sortBy: Record<string, 1 | -1> = { createdAt: -1 };
  if (params.sort === "price-asc") sortBy = { pricePerKg: 1 };
  else if (params.sort === "price-desc") sortBy = { pricePerKg: -1 };
  else if (params.sort === "harvest-asc") sortBy = { harvestDate: 1 };

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.limit) || 9));

  const [batches, total] = await Promise.all([
    Batch.find(query)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit),
    Batch.countDocuments(query),
  ]);

  return {
    batches,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export const createBatchSchema = z.object({
  cropId: z.string().min(1, "Crop is required"),
  title: z.string().min(4, "Title must be at least 4 characters").max(140),
  description: z.string().min(10, "Description must be at least 10 characters").max(2000),
  image: z.string().url("Valid image URL is required"),
  district: z.enum(BANGLADESH_DISTRICTS),
  harvestDate: z.string().refine((val) => {
    const d = new Date(val);
    return !Number.isNaN(d.getTime()) && d > new Date();
  }, "Harvest date must be a valid future date"),
  totalKg: z.coerce.number().int().positive("Total kg must be a positive whole number"),
  pricePerKg: z.coerce.number().positive("Price per kg must be positive"),
  minOrderKg: z.coerce.number().int().positive("Minimum order must be a positive whole number"),
  deliveryCharge: z.coerce.number().min(0, "Delivery charge cannot be negative"),
});

export const updateBatchSchema = z.object({
  title: z.string().min(4).max(140).optional(),
  description: z.string().min(10).max(2000).optional(),
  image: z.string().url().optional(),
  district: z.enum(BANGLADESH_DISTRICTS).optional(),
  harvestDate: z
    .string()
    .refine((val) => {
      const d = new Date(val);
      return !Number.isNaN(d.getTime()) && d > new Date();
    }, "Harvest date must be in the future")
    .optional(),
  totalKg: z.coerce.number().int().positive().optional(),
  pricePerKg: z.coerce.number().positive().optional(),
  minOrderKg: z.coerce.number().int().positive().optional(),
  deliveryCharge: z.coerce.number().min(0).optional(),
});

interface OperatorContext {
  email: string;
  name?: string;
  farmName?: string;
}

export async function createBatch(
  input: z.infer<typeof createBatchSchema>,
  operator: OperatorContext
) {
  await connectDB();
  if (!mongoose.isValidObjectId(input.cropId)) {
    throw new ApiError(400, "Invalid crop ID");
  }

  const crop = await Crop.findById(input.cropId);
  if (!crop || !crop.isActive) {
    throw new ApiError(400, "Selected crop is not available or inactive");
  }

  if (input.minOrderKg > input.totalKg) {
    throw new ApiError(400, "Minimum order cannot exceed total kg");
  }

  return Batch.create({
    cropId: crop._id,
    cropName: crop.name,
    category: crop.category,
    title: input.title.trim(),
    description: input.description.trim(),
    image: input.image.trim(),
    district: input.district,
    harvestDate: new Date(input.harvestDate),
    totalKg: input.totalKg,
    availableKg: input.totalKg,
    pricePerKg: input.pricePerKg,
    minOrderKg: input.minOrderKg,
    deliveryCharge: input.deliveryCharge,
    status: "open",
    operatorName: operator.name || operator.email,
    operatorEmail: operator.email.toLowerCase(),
    farmName: operator.farmName || "Verified Farm Cooperative",
  });
}

export async function getBatchById(id: string) {
  await connectDB();
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(404, "Batch not found");
  }
  const batch = await Batch.findById(id);
  if (!batch) {
    throw new ApiError(404, "Batch not found");
  }
  return batch;
}

export async function listOperatorBatches(operatorEmail: string) {
  await connectDB();
  return Batch.find({ operatorEmail: operatorEmail.toLowerCase() }).sort({ createdAt: -1 });
}

export async function updateBatch(
  id: string,
  operatorEmail: string,
  input: z.infer<typeof updateBatchSchema>
) {
  await connectDB();
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid batch ID");
  }

  const batch = await Batch.findById(id);
  if (!batch) {
    throw new ApiError(404, "Batch not found");
  }
  if (batch.operatorEmail !== operatorEmail.toLowerCase()) {
    throw new ApiError(403, "Forbidden: you can only edit your own batches");
  }
  if (batch.status !== "open") {
    throw new ApiError(400, "Only open batches can be edited");
  }

  const soldKg = Math.max(0, batch.totalKg - batch.availableKg);
  if (input.totalKg !== undefined) {
    if (input.totalKg < soldKg) {
      throw new ApiError(
        400,
        `Total kg cannot be lower than already sold (${soldKg} kg)`
      );
    }
    batch.totalKg = input.totalKg;
    batch.availableKg = input.totalKg - soldKg;
  }

  if (input.title !== undefined) batch.title = input.title.trim();
  if (input.description !== undefined) batch.description = input.description.trim();
  if (input.image !== undefined) batch.image = input.image.trim();
  if (input.district !== undefined) batch.district = input.district;
  if (input.harvestDate !== undefined) batch.harvestDate = new Date(input.harvestDate);
  if (input.pricePerKg !== undefined) batch.pricePerKg = input.pricePerKg;
  if (input.minOrderKg !== undefined) batch.minOrderKg = input.minOrderKg;
  if (input.deliveryCharge !== undefined) batch.deliveryCharge = input.deliveryCharge;

  await batch.save();
  return batch;
}

export async function deleteBatch(id: string, operatorEmail: string) {
  await connectDB();
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid batch ID");
  }

  const batch = await Batch.findById(id);
  if (!batch) {
    throw new ApiError(404, "Batch not found");
  }
  if (batch.operatorEmail !== operatorEmail.toLowerCase()) {
    throw new ApiError(403, "Forbidden: you can only delete your own batches");
  }

  const ordersCollection = mongoose.connection.collection("orders");
  const confirmedCount = await ordersCollection.countDocuments({
    batchId: batch._id,
    status: { $in: ["confirmed", "dispatched", "delivered"] },
  });
  if (confirmedCount > 0) {
    throw new ApiError(
      409,
      "Cannot delete a batch that already has confirmed orders. Cancel the batch instead."
    );
  }

  await batch.deleteOne();
  return batch;
}

export const updateBatchStatusSchema = z.object({
  status: z.enum(["dispatched", "delivered", "cancelled"]),
});

const ALLOWED_TRANSITIONS: Record<BatchStatus, BatchStatus[]> = {
  open: ["dispatched", "cancelled"],
  dispatched: ["delivered"],
  delivered: [],
  cancelled: [],
};

/**
 * Enforces the Batch Status Rules state machine and syncs linked orders.
 */
export async function updateBatchStatus(
  id: string,
  operatorEmail: string,
  nextStatus: BatchStatus
) {
  await connectDB();
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid batch ID");
  }

  const batch = await Batch.findById(id);
  if (!batch) {
    throw new ApiError(404, "Batch not found");
  }
  if (batch.operatorEmail !== operatorEmail.toLowerCase()) {
    throw new ApiError(403, "Forbidden: you can only update your own batches");
  }

  const allowed = ALLOWED_TRANSITIONS[batch.status] || [];
  if (!allowed.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Invalid status transition: cannot move batch from '${batch.status}' to '${nextStatus}'`
    );
  }

  batch.status = nextStatus;
  await batch.save();

  const ordersCollection = mongoose.connection.collection("orders");
  let modifiedOrders = 0;

  if (nextStatus === "dispatched") {
    const res = await ordersCollection.updateMany(
      { batchId: batch._id, status: "confirmed" },
      { $set: { status: "dispatched" } }
    );
    modifiedOrders = res.modifiedCount;
  } else if (nextStatus === "delivered") {
    const res = await ordersCollection.updateMany(
      { batchId: batch._id, status: "dispatched" },
      { $set: { status: "delivered" } }
    );
    modifiedOrders = res.modifiedCount;
  } else if (nextStatus === "cancelled") {
    const res = await ordersCollection.updateMany(
      { batchId: batch._id, status: "confirmed" },
      { $set: { status: "cancelled", paymentStatus: "refund_pending" } }
    );
    modifiedOrders = res.modifiedCount;
  }

  return { batch, modifiedOrders };
}
