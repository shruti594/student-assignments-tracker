import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error("Please define MONGODB_URI in .env.local");
}

let cached = (global as any).mongoose || { conn: null, promise: null };

if (!cached.promise) {
  cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
}

export async function connectDB() {
  if (cached.conn) return cached.conn;
  cached.conn = await cached.promise;
  (global as any).mongoose = cached;
  return cached.conn;
}