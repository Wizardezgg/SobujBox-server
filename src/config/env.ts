import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || "development",
  MONGO_URI: process.env.MONGO_URI || "",
  DB_NAME: process.env.DB_NAME || "sobujbox",
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:3000",
  SERVER_URL: process.env.SERVER_URL || "http://localhost:5000",
  ALLOWED_ORIGINS: (
    process.env.ALLOWED_ORIGINS ||
    process.env.CLIENT_URL ||
    "http://localhost:3000"
  )
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET || "dev-better-auth-secret-change-in-prod",
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL || process.env.SERVER_URL || "http://localhost:5000",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || "",
  JWT_SECRET: process.env.JWT_SECRET || "dev-jwt-secret-change-in-prod",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  SSLCOMMERZ_STORE_ID: process.env.SSLCOMMERZ_STORE_ID || "",
  SSLCOMMERZ_STORE_PASS: process.env.SSLCOMMERZ_STORE_PASS || "",
  SSLCOMMERZ_IS_LIVE: process.env.SSLCOMMERZ_IS_LIVE === "true",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
};
