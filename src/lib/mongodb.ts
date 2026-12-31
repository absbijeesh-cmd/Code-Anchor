import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || "";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  failedAt: number | null;
}

declare global {
  // eslint-disable-next-line no-var
  var __mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.__mongooseCache || {
  conn: null,
  promise: null,
  failedAt: null,
};

global.__mongooseCache = cached;

/**
 * Connects to MongoDB when MONGODB_URI is set.
 * Returns null gracefully when unconfigured or unreachable so the app can use its seeded fallback store.
 */
export async function connectDB(): Promise<typeof mongoose | null> {
  if (!MONGODB_URI) return null;

  if (cached.conn) return cached.conn;

  // Back off for 30s after a connection failure to keep API responses fast
  if (cached.failedAt && Date.now() - cached.failedAt < 30_000) {
    return null;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 2500,
      })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
    cached.failedAt = null;
    return cached.conn;
  } catch {
    cached.promise = null;
    cached.failedAt = Date.now();
    return null;
  }
}
