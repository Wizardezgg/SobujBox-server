import type { UserRole } from "../constants/categories";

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

export {};
