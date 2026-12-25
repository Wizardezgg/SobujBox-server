import { Router } from "express";
import { verifyToken, verifyUser, verifyVerifiedOperator } from "../../middlewares/auth";
import { askAssistant, writeDescription } from "./ai.controller";

const aiRouter = Router();

aiRouter.post("/assistant", verifyToken, verifyUser, askAssistant);
aiRouter.post("/description", verifyToken, verifyVerifiedOperator, writeDescription);

export default aiRouter;
