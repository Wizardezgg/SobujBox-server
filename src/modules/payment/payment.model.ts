import mongoose, { Schema, type Document } from "mongoose";

export const PAYMENT_RECORD_STATUSES = ["VALID", "FAILED", "CANCELLED"] as const;
export type PaymentRecordStatus = (typeof PAYMENT_RECORD_STATUSES)[number];

export interface IPayment extends Document {
  orderId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  tranId: string;
  valId?: string;
  amount: number;
  currency: string;
  status: PaymentRecordStatus;
  cardType?: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  createdAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    batchId: { type: Schema.Types.ObjectId, ref: "Batch", required: true, index: true },
    tranId: { type: String, required: true, index: true },
    valId: { type: String, default: "" },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "BDT" },
    status: { type: String, enum: PAYMENT_RECORD_STATUSES, required: true, index: true },
    cardType: { type: String, default: "" },
    buyerEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    operatorEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    cropName: { type: String, required: true, trim: true },
  },
  {
    collection: "payments",
    timestamps: { createdAt: true, updatedAt: true },
    versionKey: false,
  }
);

export const Payment =
  (mongoose.models.Payment as mongoose.Model<IPayment>) ||
  mongoose.model<IPayment>("Payment", paymentSchema);
