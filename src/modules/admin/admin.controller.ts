import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  listAllBatchesAdmin,
  listAllPaymentsAdmin,
  listAllUsers,
  setOperatorVerification,
  verifyOperatorSchema,
} from "./admin.service";

export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  const role = typeof req.query.role === "string" ? req.query.role : undefined;
  const users = await listAllUsers(role);
  res.json({ ok: true, users });
});

export const verifyOperatorAccount = asyncHandler(async (req: Request, res: Response) => {
  const parsed = verifyOperatorSchema.parse(req.body);
  const user = await setOperatorVerification(String(req.params.id), parsed.isVerified);
  res.json({
    ok: true,
    message: parsed.isVerified ? "Operator verified" : "Operator unverified",
    user,
  });
});

export const getAllBatches = asyncHandler(async (req: Request, res: Response) => {
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const batches = await listAllBatchesAdmin(status);
  res.json({ ok: true, batches });
});

export const getAllPayments = asyncHandler(async (req: Request, res: Response) => {
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const data = await listAllPaymentsAdmin(status);
  res.json({ ok: true, ...data });
});
