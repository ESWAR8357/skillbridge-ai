import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../server/app";
import { initial } from "../src/domain";
let db: MongoMemoryServer;
beforeAll(async () => {
  process.env.JWT_SECRET =
    "test-only-secret-not-a-production-credential-123456";
  db = await MongoMemoryServer.create({ instance: { launchTimeout: 30000 } });
  await mongoose.connect(db.getUri());
  await mongoose.models.User.init();
}, 180000);
afterAll(async () => {
  await mongoose.disconnect();
  if (db) await db.stop();
});
describe("real MongoDB account workflows", () => {
  it("registers with hashed passwords, persists progress and isolates users", async () => {
    const alice = request.agent(app),
      bob = request.agent(app);
    const a = await alice.post("/api/auth/register").send({
      name: "Test Alice",
      email: "alice@example.test",
      password: "test-password-12345",
    });
    expect(a.status).toBe(200);
    expect(a.headers["set-cookie"][0]).toContain("HttpOnly");
    const stored = await mongoose.models.User.findOne({
      email: "alice@example.test",
    });
    expect(stored.password).not.toBe("test-password-12345");
    expect(stored.password).toMatch(/^\$2/);
    expect(
      (
        await bob.post("/api/auth/register").send({
          name: "Test Bob",
          email: "bob@example.test",
          password: "test-password-12345",
        })
      ).status,
    ).toBe(200);
    const progress = { ...initial, name: "Test Alice", skills: ["React"] };
    expect((await alice.put("/api/progress").send(progress)).status).toBe(200);
    expect((await alice.get("/api/progress")).body.progress.skills).toEqual([
      "React",
    ]);
    expect((await bob.get("/api/progress")).body.progress).toBeNull();
    expect((await alice.post("/api/logout")).status).toBe(200);
    expect((await alice.get("/api/progress")).status).toBe(401);
    expect(
      (
        await alice.post("/api/auth/login").send({
          email: "alice@example.test",
          password: "wrong-password-12345",
        })
      ).status,
    ).toBe(401);
    expect(
      (
        await alice.post("/api/auth/login").send({
          email: "ALICE@example.test",
          password: "test-password-12345",
        })
      ).status,
    ).toBe(200);
    expect((await alice.get("/api/progress")).body.progress.skills).toEqual([
      "React",
    ]);
  }, 30000);
  it("rejects duplicate users and Unicode passwords beyond bcrypt byte limit", async () => {
    expect(
      (
        await request(app).post("/api/auth/register").send({
          name: "Duplicate",
          email: "alice@example.test",
          password: "test-password-12345",
        })
      ).status,
    ).toBe(409);
    expect(
      (
        await request(app)
          .post("/api/auth/register")
          .send({
            name: "Unicode",
            email: "unicode@example.test",
            password: "界".repeat(30),
          })
      ).status,
    ).toBe(400);
  });
});
