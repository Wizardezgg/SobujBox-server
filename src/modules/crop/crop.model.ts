import mongoose, { Schema, type Document } from "mongoose";
import { CROP_CATEGORIES, type CropCategory } from "../../constants/categories";

export interface ICrop extends Document {
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
  createdAt: Date;
}

const cropSchema = new Schema<ICrop>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    category: { type: String, enum: CROP_CATEGORIES, required: true },
    image: { type: String, required: true, trim: true },
    season: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    isActive: { type: Boolean, default: true },
  },
  {
    collection: "crops",
    timestamps: { createdAt: true, updatedAt: true },
    versionKey: false,
  }
);

export const Crop =
  (mongoose.models.Crop as mongoose.Model<ICrop>) ||
  mongoose.model<ICrop>("Crop", cropSchema);
