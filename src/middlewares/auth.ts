import type { NextFunction, Request, Response } from "express";
import { getNativeDb } from "../config/db";
import type { UserRole } from "../constants/categories";
import { verifyJwt } from "../lib/jwt";
import { ApiError } from "../utils/ApiError";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role?: UserRole;
        name?: string;
        farmName?: string;
        isVerified?: boolean;
      };
    }
  }
}

interface DbUserDoc {
  _id: { toString(): string };
  email: string;
  name?: string;
  role?: UserRole;
  farmName?: string;
  isVerified?: boolean;
}

/**
 * Challenge 2: Verify Authorization: Bearer <token>.
 * Missing or invalid token → 401 Unauthorized.
 */
export function verifyToken(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new ApiError(401, "Unauthorized: missing Bearer token"));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(new ApiError(401, "Unauthorized: empty token"));
  }

  try {
    const decoded = verifyJwt(token);
    if (!decoded?.email) {
      return next(new ApiError(401, "Unauthorized: invalid token payload"));
    }
    req.user = {
      id: decoded.id,
      email: decoded.email.toLowerCase(),
      role: decoded.role,
    };
    return next();
  } catch {
    return next(new ApiError(401, "Unauthorized: invalid or expired token"));
  }
}

async function loadUserByEmail(email: string): Promise<DbUserDoc | null> {
  const db = await getNativeDb();
  return db.collection<DbUserDoc>("user").findOne({ email: email.toLowerCase() });
}

function createRoleGuard(requiredRole: UserRole, requireVerified = false) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (!req.user?.email) {
        return next(new ApiError(401, "Unauthorized: token missing user email"));
      }

      const dbUser = await loadUserByEmail(req.user.email);
      if (!dbUser) {
        return next(new ApiError(401, "Unauthorized: account not found"));
      }

      const role = dbUser.role ?? "user";
      if (role !== requiredRole) {
        return next(
          new ApiError(403, `Forbidden: requires ${requiredRole} access`)
        );
      }

      if (requireVerified && !dbUser.isVerified) {
        return next(
          new ApiError(
            403,
            "Forbidden: your operator account is waiting for admin verification"
          )
        );
      }

      req.user = {
        id: dbUser._id.toString(),
        email: dbUser.email.toLowerCase(),
        role,
        name: dbUser.name,
        farmName: dbUser.farmName,
        isVerified: Boolean(dbUser.isVerified),
      };

      return next();
    } catch (err) {
      return next(err);
    }
  };
}

export const verifyUser = createRoleGuard("user");
export const verifyOperator = createRoleGuard("operator", false);
export const verifyVerifiedOperator = createRoleGuard("operator", true);
export const verifyAdmin = createRoleGuard("admin");
