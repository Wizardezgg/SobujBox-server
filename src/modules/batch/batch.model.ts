import mongoose, { Schema, type Document } from "mongoose";
import { CROP_CATEGORIES, type CropCategory } from "../../constants/categories";

export const BATCH_STATUSES = ["open", "dispatched", "delivered", "cancelled"] as const;
export type BatchStatus = (typeof BATCH_STATUSES)[number];

export interface IBatch extends Document {
  cropId: mongoose.Types.ObjectId;
  cropName: string;
  category: CropCategory;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: Date;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt: Date;
}

const batchSchema = new Schema<IBatch>(
  {
    cropId: { type: Schema.Types.ObjectId, ref: "Crop", required: true, index: true },
    cropName: { type: String, required: true, trim: true },
    category: { type: String, enum: CROP_CATEGORIES, required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true, index: true },
    harvestDate: { type: Date, required: true },
    totalKg: { type: Number, required: true, min: 1 },
    availableKg: { type: Number, required: true, min: 0 },
    pricePerKg: { type: Number, required: true, min: 1 },
    minOrderKg: { type: Number, required: true, min: 1 },
    deliveryCharge: { type: Number, required: true, min: 0 },
    status: { type: String, enum: BATCH_STATUSES, default: "open", index: true },
    operatorName: { type: String, required: true, trim: true },
    operatorEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    farmName: { type: String, required: true, trim: true },
  },
  {
    collection: "batches",
    timestamps: { createdAt: true, updatedAt: true },
    versionKey: false,
  }
);

export const Batch =
  (mongoose.models.Batch as mongoose.Model<IBatch>) ||
  mongoose.model<IBatch>("Batch", batchSchema);
