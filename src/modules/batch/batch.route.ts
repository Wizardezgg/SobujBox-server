import { Router } from "express";
import { verifyOperator, verifyToken, verifyVerifiedOperator } from "../../middlewares/auth";
import {
  addBatch,
  editBatch,
  getBatches,
  getMyBatches,
  getSingleBatch,
  removeBatch,
} from "./batch.controller";

const batchRouter = Router();

batchRouter.get("/", getBatches);

batchRouter.get("/operator/mine", verifyToken, verifyOperator, getMyBatches);
batchRouter.get("/:id", getSingleBatch);
batchRouter.post("/", verifyToken, verifyVerifiedOperator, addBatch);
batchRouter.patch("/:id", verifyToken, verifyVerifiedOperator, editBatch);
batchRouter.delete("/:id", verifyToken, verifyVerifiedOperator, removeBatch);

export default batchRouter;
