import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "../../config/db";
import { ApiError } from "../../utils/ApiError";
import { Batch } from "../batch/batch.model";
import { Payment } from "../payment/payment.model";
import { User } from "../user/user.model";

export const verifyOperatorSchema = z.object({
  isVerified: z.boolean(),
});

export async function listAllUsers(role?: string) {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (role && role !== "all") {
    filter.role = role;
  }
  return User.find(filter)
    .select("name email image role phone district address farmName isVerified createdAt")
    .sort({ createdAt: -1 });
}

export async function setOperatorVerification(id: string, isVerified: boolean) {
  await connectDB();
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid user ID");
  }

  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "User not found");
  if (user.role !== "operator") {
    throw new ApiError(400, "Only operator accounts can be verified or unverified");
  }

  user.isVerified = isVerified;
  await user.save();
  return user;
}

export async function listAllBatchesAdmin(status?: string) {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (status && status !== "all") {
    filter.status = status;
  }
  return Batch.find(filter).sort({ createdAt: -1 });
}

export async function listAllPaymentsAdmin(status?: string) {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (status && status !== "all") {
    filter.status = status;
  }

  const [payments, validAgg] = await Promise.all([
    Payment.find(filter).sort({ createdAt: -1 }),
    Payment.aggregate([
      { $match: { status: "VALID" } },
      { $group: { _id: null, totalValidRevenue: { $sum: "$amount" } } },
    ]),
  ]);

  return {
    payments,
    totalValidRevenue: validAgg[0]?.totalValidRevenue ?? 0,
  };
}
