import mongoose from "mongoose";
import { MongoClient, type Db } from "mongodb";
import { env } from "./env";

interface GlobalMongoCache {
  mongooseConn: typeof mongoose | null;
  mongoosePromise: Promise<typeof mongoose> | null;
  nativeClient: MongoClient | null;
  nativePromise: Promise<MongoClient> | null;
}

const globalForMongo = globalThis as typeof globalThis & {
  __sobujboxMongo?: GlobalMongoCache;
};

const cache: GlobalMongoCache = globalForMongo.__sobujboxMongo ?? {
  mongooseConn: null,
  mongoosePromise: null,
  nativeClient: null,
  nativePromise: null,
};
globalForMongo.__sobujboxMongo = cache;

/**
 * Cached Mongoose connection safe for Vercel serverless warm/cold starts.
 */
export async function connectDB(): Promise<typeof mongoose> {
  if (!env.MONGO_URI) {
    throw new Error("MONGO_URI is not configured in environment variables.");
  }

  if (cache.mongooseConn && mongoose.connection.readyState === 1) {
    return cache.mongooseConn;
  }

  if (!cache.mongoosePromise) {
    cache.mongoosePromise = mongoose.connect(env.MONGO_URI, {
      dbName: env.DB_NAME,
      bufferCommands: false,
    });
  }

  cache.mongooseConn = await cache.mongoosePromise;
  return cache.mongooseConn;
}

/**
 * Cached native MongoClient DB handle used by BetterAuth MongoDB adapter.
 */
export async function getMongoClient(): Promise<MongoClient> {
  if (!env.MONGO_URI) {
    throw new Error("MONGO_URI is not configured in environment variables.");
  }

  if (cache.nativeClient) {
    return cache.nativeClient;
  }

  if (!cache.nativePromise) {
    const client = new MongoClient(env.MONGO_URI);
    cache.nativePromise = client.connect();
  }

  cache.nativeClient = await cache.nativePromise;
  return cache.nativeClient;
}

export async function getNativeDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(env.DB_NAME);
}
