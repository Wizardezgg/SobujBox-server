import { Router } from "express";
import { verifyAdmin, verifyToken } from "../../middlewares/auth";
import { addCrop, editCrop, getCrops, removeCrop } from "./crop.controller";

const cropRouter = Router();

cropRouter.get("/", getCrops);
cropRouter.post("/", verifyToken, verifyAdmin, addCrop);
cropRouter.patch("/:id", verifyToken, verifyAdmin, editCrop);
cropRouter.delete("/:id", verifyToken, verifyAdmin, removeCrop);

export default cropRouter;
