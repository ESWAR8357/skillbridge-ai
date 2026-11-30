import mongoose from "mongoose";
import { User, Session } from "./models.js";
let connecting: Promise<unknown> | undefined;
export async function connectDatabase() {
  if (connecting) {
    await connecting;
    return;
  }
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI)
    throw Object.assign(new Error("Database is not configured."), {
      status: 503,
    });
  connecting = mongoose
    .connect(process.env.MONGODB_URI, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    })
    .then(async () => {
      await Promise.all([User.init(), Session.init()]);
    });
  try {
    await connecting;
  } finally {
    connecting = undefined;
  }
}
