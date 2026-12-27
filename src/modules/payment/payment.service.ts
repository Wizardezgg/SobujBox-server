import crypto from "crypto";
import { connectDB } from "../../config/db";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";
import { Batch } from "../batch/batch.model";
import { Order } from "../order/order.model";
import { Payment } from "./payment.model";

function getSslBaseUrl(): string {
  return env.SSLCOMMERZ_IS_LIVE
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";
}

export async function initSslPaymentForOrder(orderId: string, buyerEmail: string) {
  await connectDB();

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (order.buyerEmail !== buyerEmail.toLowerCase()) {
    throw new ApiError(403, "Forbidden: not your order");
  }
  if (order.paymentStatus === "paid") {
    throw new ApiError(400, "Order is already paid");
  }

  if (!env.SSLCOMMERZ_STORE_ID || !env.SSLCOMMERZ_STORE_PASS) {
    throw new ApiError(
      500,
      "SSLCommerz credentials are not configured on the server."
    );
  }

  // Ensure retries never collide with a previous SSLCommerz session's tran_id.
  const freshTranId = `SBX-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  order.tranId = freshTranId;
  await order.save();

  const form = new URLSearchParams({
    store_id: env.SSLCOMMERZ_STORE_ID,
    store_passwd: env.SSLCOMMERZ_STORE_PASS,
    total_amount: String(order.totalAmount),
    currency: "BDT",
    tran_id: freshTranId,
    success_url: `${env.SERVER_URL}/api/payment/success`,
    fail_url: `${env.SERVER_URL}/api/payment/fail`,
    cancel_url: `${env.SERVER_URL}/api/payment/cancel`,
    shipping_method: "Courier",
    product_name: order.batchTitle,
    product_category: order.cropName,
    product_profile: "physical-goods",
    cus_name: order.buyerName,
    cus_email: order.buyerEmail,
    cus_add1: order.deliveryAddress,
    cus_city: order.deliveryDistrict,
    cus_country: "Bangladesh",
    cus_phone: order.buyerPhone,
    ship_name: order.buyerName,
    ship_add1: order.deliveryAddress,
    ship_city: order.deliveryDistrict,
    ship_country: "Bangladesh",
    ship_postcode: "1200",
  });

  const resp = await fetch(`${getSslBaseUrl()}/gwprocess/v4/api.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });

  const data = (await resp.json()) as {
    status?: string;
    GatewayPageURL?: string;
    failedreason?: string;
  };

  if (data.status !== "SUCCESS" || !data.GatewayPageURL) {
    throw new ApiError(
      502,
      data.failedreason || "Failed to initialize SSLCommerz payment session"
    );
  }

  return { GatewayPageURL: data.GatewayPageURL, tranId: freshTranId, orderId: order._id };
}

interface ValidationResponse {
  status?: string;
  tran_id?: string;
  val_id?: string;
  amount?: string;
  currency?: string;
  card_type?: string;
}

/**
 * Challenge 4: Validate SSLCommerz callback and atomically decrement availableKg
 * using conditional findOneAndUpdate so availableKg can never go below 0.
 */
export async function handlePaymentSuccessCallback(body: Record<string, string>) {
  await connectDB();

  const tranId = body.tran_id || "";
  const valId = body.val_id || "";
  if (!tranId || !valId) {
    return `${env.CLIENT_URL}/payment/fail?reason=missing_params`;
  }

  const order = await Order.findOne({ tranId });
  if (!order) {
    return `${env.CLIENT_URL}/payment/fail?reason=order_not_found`;
  }

  // Idempotency guard if SSLCommerz retries the webhook
  if (order.paymentStatus === "paid") {
    return `${env.CLIENT_URL}/payment/success?tranId=${encodeURIComponent(tranId)}`;
  }

  const validateUrl =
    `${getSslBaseUrl()}/validator/api/validationserverAPI.php` +
    `?val_id=${encodeURIComponent(valId)}` +
    `&store_id=${encodeURIComponent(env.SSLCOMMERZ_STORE_ID)}` +
    `&store_passwd=${encodeURIComponent(env.SSLCOMMERZ_STORE_PASS)}` +
    `&format=json`;

  const resp = await fetch(validateUrl);
  const validation = (await resp.json()) as ValidationResponse;

  const isValidStatus =
    validation.status === "VALID" || validation.status === "VALIDATED";
  const amountMatches = Math.abs(Number(validation.amount) - order.totalAmount) < 0.01;
  const tranMatches = validation.tran_id === order.tranId;

  if (!isValidStatus || !amountMatches || !tranMatches) {
    await Payment.create({
      orderId: order._id,
      batchId: order.batchId,
      tranId: order.tranId,
      valId,
      amount: order.totalAmount,
      currency: "BDT",
      status: "FAILED",
      cardType: validation.card_type || body.card_type || "",
      buyerEmail: order.buyerEmail,
      operatorEmail: order.operatorEmail,
      cropName: order.cropName,
    });
    order.status = "failed";
    await order.save();
    return `${env.CLIENT_URL}/payment/fail?tranId=${encodeURIComponent(tranId)}`;
  }

  // Always record the VALID payment first so refund reconciliation has an audit trail
  await Payment.create({
    orderId: order._id,
    batchId: order.batchId,
    tranId: order.tranId,
    valId,
    amount: order.totalAmount,
    currency: "BDT",
    status: "VALID",
    cardType: validation.card_type || body.card_type || "",
    buyerEmail: order.buyerEmail,
    operatorEmail: order.operatorEmail,
    cropName: order.cropName,
  });

  // Atomic conditional decrement — prevents overselling under concurrent payments
  const updatedBatch = await Batch.findOneAndUpdate(
    {
      _id: order.batchId,
      status: "open",
      availableKg: { $gte: order.quantityKg },
    },
    { $inc: { availableKg: -order.quantityKg } },
    { new: true }
  );

  if (!updatedBatch) {
    order.status = "cancelled";
    order.paymentStatus = "refund_pending";
    await order.save();
    return `${env.CLIENT_URL}/payment/success?tranId=${encodeURIComponent(
      tranId
    )}&status=refund_pending`;
  }

  order.status = "confirmed";
  order.paymentStatus = "paid";
  await order.save();

  return `${env.CLIENT_URL}/payment/success?tranId=${encodeURIComponent(tranId)}`;
}

export async function handlePaymentFailureOrCancel(
  body: Record<string, string>,
  kind: "FAILED" | "CANCELLED"
) {
  await connectDB();

  const tranId = body.tran_id || "";
  if (tranId) {
    const order = await Order.findOne({ tranId });
    if (order && order.paymentStatus === "unpaid") {
      await Payment.create({
        orderId: order._id,
        batchId: order.batchId,
        tranId: order.tranId,
        amount: order.totalAmount,
        currency: "BDT",
        status: kind,
        cardType: body.card_type || "",
        buyerEmail: order.buyerEmail,
        operatorEmail: order.operatorEmail,
        cropName: order.cropName,
      });
      order.status = "failed";
      await order.save();
    }
  }

  const target = kind === "FAILED" ? "fail" : "cancel";
  return `${env.CLIENT_URL}/payment/${target}${
    tranId ? `?tranId=${encodeURIComponent(tranId)}` : ""
  }`;
}

export async function listBuyerPayments(buyerEmail: string) {
  await connectDB();
  return Payment.find({ buyerEmail: buyerEmail.toLowerCase() }).sort({ createdAt: -1 });
}

export async function getOrderSummaryByTranId(tranId: string, buyerEmail: string) {
  await connectDB();
  const order = await Order.findOne({ tranId });
  if (!order) throw new ApiError(404, "Order not found");
  if (order.buyerEmail !== buyerEmail.toLowerCase()) {
    throw new ApiError(403, "Forbidden: not your order");
  }
  return order;
}
