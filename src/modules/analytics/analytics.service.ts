import { connectDB } from "../../config/db";
import { Batch } from "../batch/batch.model";
import { Order } from "../order/order.model";
import { Payment } from "../payment/payment.model";
import { User } from "../user/user.model";

/**
 * Operator dashboard stats using MongoDB aggregation pipelines ($match, $group, $sum).
 */
export async function getOperatorAnalytics(operatorEmail: string) {
  await connectDB();
  const email = operatorEmail.toLowerCase();

  const [batchAgg, revenueAgg, revenueByCrop, validPayments] = await Promise.all([
    Batch.aggregate([
      { $match: { operatorEmail: email } },
      {
        $group: {
          _id: null,
          totalBatches: { $sum: 1 },
          openBatches: {
            $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] },
          },
          totalKgSold: {
            $sum: { $subtract: ["$totalKg", "$availableKg"] },
          },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { operatorEmail: email, status: "VALID" } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$amount" },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { operatorEmail: email, status: "VALID" } },
      {
        $group: {
          _id: { $ifNull: ["$cropName", "Other"] },
          revenue: { $sum: "$amount" },
        },
      },
      { $sort: { revenue: -1 } },
      { $project: { _id: 0, cropName: "$_id", revenue: 1 } },
    ]),
    Payment.find({ operatorEmail: email, status: "VALID" })
      .sort({ createdAt: 1 })
      .select("amount cropName createdAt -_id")
      .lean(),
  ]);

  return {
    totalBatches: batchAgg[0]?.totalBatches ?? 0,
    openBatches: batchAgg[0]?.openBatches ?? 0,
    totalKgSold: batchAgg[0]?.totalKgSold ?? 0,
    totalRevenue: revenueAgg[0]?.totalRevenue ?? 0,
    revenueByCrop,
    payments: validPayments,
  };
}

/**
 * Admin overview stats + chart series using MongoDB aggregation pipelines.
 */
export async function getAdminAnalytics() {
  await connectDB();

  const [userCounts, totalBatches, revenueAgg, revenueByCategory, ordersByMonth] =
    await Promise.all([
      User.aggregate([
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            totalOperators: {
              $sum: { $cond: [{ $eq: ["$role", "operator"] }, 1, 0] },
            },
            pendingOperators: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$role", "operator"] },
                      { $eq: ["$isVerified", false] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
      Batch.countDocuments(),
      Payment.aggregate([
        { $match: { status: "VALID" } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$amount" },
          },
        },
      ]),
      Payment.aggregate([
        { $match: { status: "VALID" } },
        {
          $lookup: {
            from: "batches",
            localField: "batchId",
            foreignField: "_id",
            as: "batch",
          },
        },
        { $unwind: { path: "$batch", preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: { $ifNull: ["$batch.category", "Other"] },
            revenue: { $sum: "$amount" },
          },
        },
        { $sort: { revenue: -1 } },
        { $project: { _id: 0, category: "$_id", revenue: 1 } },
      ]),
      Order.aggregate([
        {
          $match: {
            status: { $in: ["confirmed", "dispatched", "delivered"] },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m", date: "$createdAt" },
            },
            orders: { $sum: 1 },
            kg: { $sum: "$quantityKg" },
          },
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, month: "$_id", orders: 1, kg: 1 } },
      ]),
    ]);

  return {
    totalUsers: userCounts[0]?.totalUsers ?? 0,
    totalOperators: userCounts[0]?.totalOperators ?? 0,
    pendingOperators: userCounts[0]?.pendingOperators ?? 0,
    totalBatches,
    totalRevenue: revenueAgg[0]?.totalRevenue ?? 0,
    revenueByCategory,
    ordersByMonth,
  };
}
