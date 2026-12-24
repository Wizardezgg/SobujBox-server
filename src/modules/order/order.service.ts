import crypto from "crypto";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "../../config/db";
import { BANGLADESH_DISTRICTS } from "../../constants/districts";
import { ApiError } from "../../utils/ApiError";
import { Batch } from "../batch/batch.model";
import { Order } from "./order.model";

export const createOrderSchema = z.object({
  batchId: z.string().min(1, "Batch ID is required"),
  quantityKg: z.coerce
    .number()
    .int("Quantity must be a whole number")
    .positive("Quantity must be greater than zero"),
  buyerPhone: z.string().min(7, "Valid phone number is required").max(25),
  deliveryDistrict: z.enum(BANGLADESH_DISTRICTS),
  deliveryAddress: z.string().min(5, "Delivery address is required").max(300),
});

export const reviewOrderSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  reviewComment: z.string().max(500).optional(),
});

function generateTranId(): string {
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SBX-${Date.now()}-${rand}`;
}

export async function createPendingOrder(
  input: z.infer<typeof createOrderSchema>,
  buyer: { email: string; name?: string }
) {
  await connectDB();

  if (!mongoose.isValidObjectId(input.batchId)) {
    throw new ApiError(400, "Invalid batch ID");
  }

  const batch = await Batch.findById(input.batchId);
  if (!batch) {
    throw new ApiError(404, "Harvest batch not found");
  }

  if (batch.status !== "open") {
    throw new ApiError(400, "This batch is no longer open for pre-orders");
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (new Date(batch.harvestDate) < today) {
    throw new ApiError(400, "The harvest date for this batch has already passed");
  }

  if (batch.availableKg <= 0) {
    throw new ApiError(400, "This batch is Sold Out");
  }

  if (input.quantityKg < batch.minOrderKg) {
    throw new ApiError(400, `Minimum order for this batch is ${batch.minOrderKg} kg`);
  }

  if (input.quantityKg > batch.availableKg) {
    throw new ApiError(
      400,
      `Only ${batch.availableKg} kg remaining in this batch`
    );
  }

  // Always compute totalAmount strictly on the server — never trust client totals.
  const totalAmount = input.quantityKg * batch.pricePerKg + batch.deliveryCharge;
  const tranId = generateTranId();

  return Order.create({
    batchId: batch._id,
    batchTitle: batch.title,
    cropName: batch.cropName,
    image: batch.image,
    harvestDate: batch.harvestDate,
    operatorEmail: batch.operatorEmail,
    farmName: batch.farmName,
    buyerName: buyer.name || buyer.email,
    buyerEmail: buyer.email.toLowerCase(),
    buyerPhone: input.buyerPhone.trim(),
    deliveryAddress: input.deliveryAddress.trim(),
    deliveryDistrict: input.deliveryDistrict,
    quantityKg: input.quantityKg,
    pricePerKg: batch.pricePerKg,
    deliveryCharge: batch.deliveryCharge,
    totalAmount,
    status: "pending",
    paymentStatus: "unpaid",
    tranId,
  });
}

export async function listBuyerOrders(buyerEmail: string, status?: string) {
  await connectDB();
  const filter: Record<string, unknown> = { buyerEmail: buyerEmail.toLowerCase() };
  if (status && status !== "all") {
    filter.status = status;
  }
  return Order.find(filter).sort({ createdAt: -1 });
}

export async function listOrdersForBatch(batchId: string, operatorEmail: string) {
  await connectDB();
  if (!mongoose.isValidObjectId(batchId)) {
    throw new ApiError(400, "Invalid batch ID");
  }

  const batch = await Batch.findById(batchId);
  if (!batch) {
    throw new ApiError(404, "Batch not found");
  }
  if (batch.operatorEmail !== operatorEmail.toLowerCase()) {
    throw new ApiError(403, "Forbidden: you can only view orders for your own batches");
  }

  const orders = await Order.find({ batchId: batch._id }).sort({ createdAt: -1 });
  const totalKgSold = batch.totalKg - batch.availableKg;
  const revenue = orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return {
    batch,
    summary: {
      totalOrders: orders.length,
      totalKgSold,
      kgLeft: batch.availableKg,
      revenue,
    },
    orders,
  };
}

export async function submitOrderReview(
  orderId: string,
  buyerEmail: string,
  input: z.infer<typeof reviewOrderSchema>
) {
  await connectDB();
  if (!mongoose.isValidObjectId(orderId)) {
    throw new ApiError(400, "Invalid order ID");
  }

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (order.buyerEmail !== buyerEmail.toLowerCase()) {
    throw new ApiError(403, "Forbidden: you can only review your own orders");
  }
  if (order.status !== "delivered") {
    throw new ApiError(400, "Only delivered orders can be reviewed");
  }

  order.rating = input.rating;
  order.reviewComment = input.reviewComment?.trim() || "";
  order.reviewedAt = new Date();
  await order.save();
  return order;
}
