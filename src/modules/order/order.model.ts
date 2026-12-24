import mongoose, { Schema, type Document } from "mongoose";

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "failed",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["unpaid", "paid", "refund_pending"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface IOrder extends Document {
  batchId: mongoose.Types.ObjectId;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: Date;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  tranId: string;
  // Embedded review keeps the app strictly at 5 MongoDB collections.
  rating?: number;
  reviewComment?: string;
  reviewedAt?: Date;
  createdAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    batchId: { type: Schema.Types.ObjectId, ref: "Batch", required: true, index: true },
    batchTitle: { type: String, required: true, trim: true },
    cropName: { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    harvestDate: { type: Date, required: true },
    operatorEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    farmName: { type: String, required: true, trim: true },
    buyerName: { type: String, required: true, trim: true },
    buyerEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    buyerPhone: { type: String, required: true, trim: true },
    deliveryAddress: { type: String, required: true, trim: true },
    deliveryDistrict: { type: String, required: true, trim: true },
    quantityKg: { type: Number, required: true, min: 1 },
    pricePerKg: { type: Number, required: true, min: 1 },
    deliveryCharge: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ORDER_STATUSES, default: "pending", index: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "unpaid" },
    tranId: { type: String, required: true, unique: true, trim: true },
    rating: { type: Number, min: 1, max: 5 },
    reviewComment: { type: String, maxLength: 500 },
    reviewedAt: { type: Date },
  },
  {
    collection: "orders",
    timestamps: { createdAt: true, updatedAt: true },
    versionKey: false,
  }
);

export const Order =
  (mongoose.models.Order as mongoose.Model<IOrder>) ||
  mongoose.model<IOrder>("Order", orderSchema);
