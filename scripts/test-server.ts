import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";
if (process.env.NODE_ENV === "production" || process.env.VERCEL)
  throw new Error("The test server must never run in production.");
process.env.NODE_ENV = "test";
process.env.FIREBASE_PROJECT_ID = "";
process.env.FIREBASE_WEB_API_KEY = "";
process.env.FIREBASE_AUTH_DOMAIN = "";
process.env.PHONE_AUTH_ENABLED = "false";
process.env.ENABLE_LIVE_AI = "false";
process.env.JWT_SECRET = randomBytes(48).toString("hex");
process.env.APP_ORIGIN = "http://127.0.0.1:5174";
const database = await MongoMemoryServer.create({
  instance: { launchTimeout: 30000 },
});
await mongoose.connect(database.getUri());
const { app } = await import("../server/app");
const { User, Session } = await import("../server/models");
await User.init();
await Session.init();
const server = app.listen(3101, "127.0.0.1", () =>
  console.log("Local account test API ready on 3101"),
);
async function stop() {
  server.close();
  await mongoose.disconnect();
  await database.stop();
  process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
