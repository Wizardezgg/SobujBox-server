import mongoose, { Schema, type Document } from "mongoose";
import { USER_ROLES, type UserRole } from "../../constants/categories";

export interface IUser extends Document {
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified: boolean;
  createdAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    image: { type: String, default: "" },
    role: { type: String, enum: USER_ROLES, default: "user" },
    phone: { type: String, default: "" },
    district: { type: String, default: "Dhaka" },
    address: { type: String, default: "" },
    farmName: { type: String, default: "" },
    isVerified: { type: Boolean, default: false },
  },
  {
    // Treat BetterAuth's auto-created `user` collection as our users collection.
    collection: "user",
    timestamps: { createdAt: true, updatedAt: true },
    versionKey: false,
  }
);

export const User =
  (mongoose.models.User as mongoose.Model<IUser>) ||
  mongoose.model<IUser>("User", userSchema);
