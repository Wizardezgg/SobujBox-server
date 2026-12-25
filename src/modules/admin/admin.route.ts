import { Router } from "express";
import { verifyAdmin, verifyToken } from "../../middlewares/auth";
import {
  getAllBatches,
  getAllPayments,
  getUsers,
  verifyOperatorAccount,
} from "./admin.controller";

const adminRouter = Router();

adminRouter.use(verifyToken, verifyAdmin);

adminRouter.get("/users", getUsers);
adminRouter.patch("/users/:id/verify", verifyOperatorAccount);
adminRouter.get("/batches", getAllBatches);
adminRouter.get("/payments", getAllPayments);

export default adminRouter;
