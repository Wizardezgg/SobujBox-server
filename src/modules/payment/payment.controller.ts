import type { Request, Response } from "express";
import { ApiError } from "../../utils/ApiError";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  getOrderSummaryByTranId,
  handlePaymentFailureOrCancel,
  handlePaymentSuccessCallback,
  initSslPaymentForOrder,
  listBuyerPayments,
} from "./payment.service";

export const initPayment = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  const orderId = String(req.body?.orderId || "");
  if (!orderId) throw new ApiError(400, "orderId is required");
  const result = await initSslPaymentForOrder(orderId, req.user.email);
  res.json({ ok: true, ...result });
});

export const paymentSuccess = asyncHandler(async (req: Request, res: Response) => {
  const redirectUrl = await handlePaymentSuccessCallback(req.body || {});
  res.redirect(303, redirectUrl);
});

export const paymentFail = asyncHandler(async (req: Request, res: Response) => {
  const redirectUrl = await handlePaymentFailureOrCancel(req.body || {}, "FAILED");
  res.redirect(303, redirectUrl);
});

export const paymentCancel = asyncHandler(async (req: Request, res: Response) => {
  const redirectUrl = await handlePaymentFailureOrCancel(req.body || {}, "CANCELLED");
  res.redirect(303, redirectUrl);
});

export const getMyPayments = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  const payments = await listBuyerPayments(req.user.email);
  res.json({ ok: true, payments });
});

export const getPaymentOrder = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) throw new ApiError(401, "Unauthorized");
  const order = await getOrderSummaryByTranId(
    String(req.params.tranId),
    req.user.email
  );
  res.json({ ok: true, order });
});
