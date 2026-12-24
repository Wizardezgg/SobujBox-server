import express, { type Request, type Response } from "express";
import cors from "cors";
import { env } from "./config/env";
import { getAuthNodeHandler } from "./lib/auth";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler";

const app = express();

app.use(
  cors({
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
  })
);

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

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
