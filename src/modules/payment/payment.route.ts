import { Router } from "express";
import { verifyToken, verifyUser } from "../../middlewares/auth";
import {
  getMyPayments,
  getPaymentOrder,
  initPayment,
  paymentCancel,
  paymentFail,
  paymentSuccess,
} from "./payment.controller";

const paymentRouter = Router();

// Protected buyer payment actions
paymentRouter.post("/init", verifyToken, verifyUser, initPayment);
paymentRouter.get("/my", verifyToken, verifyUser, getMyPayments);
paymentRouter.get("/order/:tranId", verifyToken, verifyUser, getPaymentOrder);

// SSLCommerz POST callbacks (validated server-side via Validation API)
paymentRouter.post("/success", paymentSuccess);
paymentRouter.post("/fail", paymentFail);
paymentRouter.post("/cancel", paymentCancel);

export default paymentRouter;
