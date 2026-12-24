import { Router } from "express";
import { verifyToken, verifyUser } from "../../middlewares/auth";
import { getMyOrders, placeOrder, reviewOrder } from "./order.controller";

const orderRouter = Router();

orderRouter.post("/", verifyToken, verifyUser, placeOrder);
orderRouter.get("/my", verifyToken, verifyUser, getMyOrders);
orderRouter.patch("/:id/review", verifyToken, verifyUser, reviewOrder);

export default orderRouter;
