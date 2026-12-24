import { z } from "zod";
import { connectDB } from "../../config/db";
import { BANGLADESH_DISTRICTS } from "../../constants/districts";
import { ApiError } from "../../utils/ApiError";
import { User } from "./user.model";

export const updateProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80).optional(),
  image: z.string().url("Image must be a valid URL").or(z.literal("")).optional(),
  phone: z.string().max(25).optional(),
  district: z.enum(BANGLADESH_DISTRICTS).optional(),
  address: z.string().max(300).optional(),
  farmName: z.string().max(120).optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export async function getUserByEmail(email: string) {
  await connectDB();
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "name email image role phone district address farmName isVerified createdAt"
  );
  if (!user) {
    throw new ApiError(404, "User account not found");
  }
  return user;
}

export async function updateUserProfile(email: string, input: UpdateProfileInput) {
  await connectDB();

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (!existing) {
    throw new ApiError(404, "User account not found");
  }

  // Explicit safe allow-list: role, email, and isVerified can never be modified here.
  const updates: Partial<UpdateProfileInput> = {};
  if (input.name !== undefined) updates.name = input.name.trim();
  if (input.image !== undefined) updates.image = input.image.trim();
  if (input.phone !== undefined) updates.phone = input.phone.trim();
  if (input.district !== undefined) updates.district = input.district;
  if (input.address !== undefined) updates.address = input.address.trim();
  if (existing.role === "operator" && input.farmName !== undefined) {
    updates.farmName = input.farmName.trim();
  }

  const updated = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { $set: updates },
    { new: true }
  ).select("name email image role phone district address farmName isVerified createdAt");

  return updated;
}
