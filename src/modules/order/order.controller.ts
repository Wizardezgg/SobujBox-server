import type { Request, Response } from "express";
import { ApiError } from "../../utils/ApiError";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createOrderSchema,
  createPendingOrder,
  listBuyerOrders,
  listOrdersForBatch,
  reviewOrderSchema,
  submitOrderReview,
} from "./order.service";

export const placeOrder = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  const parsed = createOrderSchema.parse(req.body);
  const order = await createPendingOrder(parsed, {
    email: req.user.email,
    name: req.user.name,
  });
  res.status(201).json({ ok: true, message: "Order created", order });
});

export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const orders = await listBuyerOrders(req.user.email, status);
  res.json({ ok: true, orders });
});

export const getBatchOrders = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  const data = await listOrdersForBatch(String(req.params.id), req.user.email);
  res.json({ ok: true, ...data });
});

export const reviewOrder = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  const parsed = reviewOrderSchema.parse(req.body);
  const order = await submitOrderReview(String(req.params.id), req.user.email, parsed);
  res.json({ ok: true, message: "Review submitted", order });
});
