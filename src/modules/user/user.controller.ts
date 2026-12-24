import type { Request, Response } from "express";
import { ApiError } from "../../utils/ApiError";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  getUserByEmail,
  updateProfileSchema,
  updateUserProfile,
} from "./user.service";

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) {
    throw new ApiError(401, "Unauthorized");
  }
  const user = await getUserByEmail(req.user.email);
  res.json({ ok: true, user });
});

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.email) {
    throw new ApiError(401, "Unauthorized");
  }
  const parsed = updateProfileSchema.parse(req.body);
  const user = await updateUserProfile(req.user.email, parsed);
  res.json({ ok: true, message: "Profile updated", user });
});
