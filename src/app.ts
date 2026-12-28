import express, { type Request, type Response } from "express";
import cors from "cors";
import { env } from "./config/env";
import { getAuth, getAuthNodeHandler } from "./lib/auth";
import { getNativeDb } from "./config/db";
import { signToken } from "./lib/jwt";
import type { UserRole } from "./constants/categories";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler";
import userRouter from "./modules/user/user.route";
import cropRouter from "./modules/crop/crop.route";
import batchRouter from "./modules/batch/batch.route";
import orderRouter from "./modules/order/order.route";
import paymentRouter from "./modules/payment/payment.route";
import analyticsRouter from "./modules/analytics/analytics.route";
import adminRouter from "./modules/admin/admin.route";
import aiRouter from "./modules/ai/ai.route";

const app = express();

const apiCors = cors({
  origin(origin, callback) {
    if (!origin || env.ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked for origin: ${origin}`));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
});

// SSLCommerz form POST callbacks arrive with Origin: "null" or *.sslcommerz.com.
const SSLCOMMERZ_CALLBACK_PATHS = new Set([
  "/api/payment/success",
  "/api/payment/fail",
  "/api/payment/cancel",
]);

app.use((req, res, next) => {
  if (req.method === "POST" && SSLCOMMERZ_CALLBACK_PATHS.has(req.path)) {
    const origin = req.headers.origin;
    if (!origin || origin === "null" || origin.endsWith(".sslcommerz.com")) {
      return next();
    }
  }
  return apiCors(req, res, next);
});

// Mount BetterAuth BEFORE express.json() — Express 5 uses app.use prefix matching
app.use("/api/auth", async (req, res, next) => {
  try {
    const handler = await getAuthNodeHandler();
    await handler(req, res);
  } catch (err) {
    next(err);
  }
});

// Parse JSON and SSLCommerz form-urlencoded POST callbacks
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: "SobujBox API",
    message: "Farm-to-Home Harvest Pre-Order Platform Server",
  });
});

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    ok: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

// Exchange active BetterAuth session cookie (or direct sessionToken for cross-site browsers) for a signed JWT
app.post("/api/jwt", async (req: Request, res: Response, next) => {
  try {
    const auth = await getAuth();
    const headers = new Headers();
    Object.entries(req.headers).forEach(([key, val]) => {
      if (typeof val === "string") headers.set(key, val);
    });
    const session = await auth.api.getSession({ headers });
    if (session?.user?.email) {
      const role = (session.user.role as UserRole) || "user";
      const token = signToken({
        id: session.user.id,
        email: session.user.email.toLowerCase(),
        role,
      });
      res.json({ ok: true, token });
      return;
    }

    // Fallback for browsers that block cross-site third-party cookies between Vercel domains
    const rawSessionToken =
      typeof req.body?.sessionToken === "string" ? req.body.sessionToken.trim() : "";
    if (rawSessionToken) {
      const db = await getNativeDb();
      const sessionDoc = await db.collection("session").findOne({ token: rawSessionToken });
      if (sessionDoc && new Date(sessionDoc.expiresAt).getTime() > Date.now()) {
        const userDoc = await db.collection("user").findOne({ _id: sessionDoc.userId });
        if (userDoc?.email) {
          const role = (userDoc.role as UserRole) || "user";
          const token = signToken({
            id: userDoc._id.toString(),
            email: String(userDoc.email).toLowerCase(),
            role,
          });
          res.json({ ok: true, token });
          return;
        }
      }
    }

    res.status(401).json({ ok: false, message: "No active session found" });
  } catch (err) {
    next(err);
  }
});

app.use("/api/users", userRouter);
app.use("/api/crops", cropRouter);
app.use("/api/batches", batchRouter);
app.use("/api/orders", orderRouter);
app.use("/api/payment", paymentRouter);
app.use("/api/payments", paymentRouter);
app.use("/api", analyticsRouter);
app.use("/api/admin", adminRouter);
app.use("/api/ai", aiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
