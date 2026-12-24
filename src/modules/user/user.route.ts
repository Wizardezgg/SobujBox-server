import { Router } from "express";
import { verifyToken } from "../../middlewares/auth";
import { getMe, updateMe } from "./user.controller";

const userRouter = Router();

userRouter.get("/me", verifyToken, getMe);
userRouter.patch("/me", verifyToken, updateMe);

export default userRouter;
