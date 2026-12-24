import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError";

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    ok: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      ok: false,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      ok: false,
      message: "Validation failed",
      details: err.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      })),
    });
    return;
  }

  const maybeErr = err as { code?: number; message?: string; statusCode?: number };
  if (maybeErr?.code === 11000) {
    res.status(409).json({
      ok: false,
      message: "A record with this unique value already exists.",
    });
    return;
  }

  console.error("[ServerError]", err);
  res.status(maybeErr?.statusCode || 500).json({
    ok: false,
    message: maybeErr?.message || "Internal server error",
  });
}
