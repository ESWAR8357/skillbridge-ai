import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../server/app";
import { User, Session } from "../server/models";
import { initial } from "../src/domain";
import { verifyProviderToken } from "../server/identity";
vi.mock("../server/identity", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../server/identity")>()),
  verifyProviderToken: vi.fn(),
}));
let db: MongoMemoryServer;
beforeAll(async () => {
  process.env.JWT_SECRET =
    "test-only-secret-not-a-production-credential-123456";
  db = await MongoMemoryServer.create({ instance: { launchTimeout: 30000 } });
  await mongoose.connect(db.getUri());
  await User.init();
  await Session.init();
}, 180000);
afterAll(async () => {
  await mongoose.disconnect();
  if (db) await db.stop();
});
const password = "test-password-12345";
async function register(
  agent: ReturnType<typeof request.agent>,
  name: string,
  email: string,
) {
  const r = await agent
    .post("/api/auth/register")
    .send({ name, email, password });
  expect(r.status).toBe(201);
  return r;
}
function identity(uid: string, provider = "google.com", email?: string) {
  return {
    uid,
    sub: uid,
    aud: "test-project",
    iss: "https://securetoken.google.com/test-project",
    iat: Date.now() / 1000,
    exp: Date.now() / 1000 + 3600,
    auth_time: Math.floor(Date.now() / 1000),
    firebase: { identities: {}, sign_in_provider: provider },
    ...(email ? { email, email_verified: true } : {}),
    ...(provider === "phone" ? { phone_number: "+15555550101" } : {}),
  };
}
describe("real database production account workflows", () => {
  it("atomically upgrades a legacy missing revision without allowing stale saves", async () => {
    const agent = request.agent(app);
    const account = await register(agent, "Legacy", "legacy@example.test");
    await User.collection.updateOne(
      { _id: new mongoose.Types.ObjectId(account.body.user.id) },
      { $unset: { revision: "" } },
    );
    const body = {
      userId: account.body.user.id,
      progress: initial,
      revision: 0,
    };
    const first = await agent.put("/api/progress").send(body);
    expect(first.status).toBe(200);
    expect(first.body.revision).toBe(1);
    expect((await agent.put("/api/progress").send(body)).status).toBe(409);
  });
  it("hashes passwords, restores sessions, persists progress and isolates accounts", async () => {
    const alice = request.agent(app),
      bob = request.agent(app);
    const a = await register(alice, "Alice", "alice@example.test");
    expect(a.headers["set-cookie"][0]).toContain("HttpOnly");
    expect(a.headers["cache-control"]).toContain("no-store");
    const stored = await User.findOne({ email: "alice@example.test" });
    expect(stored.password).toMatch(/^\$2/);
    expect(stored.password).not.toBe(password);
    const b = await register(bob, "Bob", "bob@example.test");
    expect((await alice.get("/api/session")).body.user.id).toBe(a.body.user.id);
    const progress = { ...initial, name: "Alice", skills: ["React"] };
    expect(
      (
        await alice
          .put("/api/progress")
          .send({ userId: a.body.user.id, progress, revision: 0 })
      ).status,
    ).toBe(200);
    expect((await alice.get("/api/progress")).body.progress.skills).toEqual([
      "React",
    ]);
    expect((await bob.get("/api/progress")).body.progress.skills).toEqual([]);
    expect(
      (
        await bob
          .put("/api/progress")
          .send({ userId: a.body.user.id, progress, revision: 0 })
      ).status,
    ).toBe(403);
    expect(
      (
        await alice
          .put("/api/progress")
          .send({ userId: a.body.user.id, progress, revision: 0 })
      ).status,
    ).toBe(409);
    const cookie = a.headers["set-cookie"][0].split(";")[0];
    await alice.post("/api/logout");
    expect(
      (await request(app).get("/api/session").set("Cookie", cookie)).status,
    ).toBe(401);
    expect((await alice.get("/api/session")).status).toBe(401);
    expect(
      (
        await alice.post("/api/auth/login").send({
          email: "alice@example.test",
          password: "incorrect-password-123",
        })
      ).status,
    ).toBe(401);
    expect(
      (
        await alice
          .post("/api/auth/login")
          .send({ email: "ALICE@example.test", password })
      ).status,
    ).toBe(200);
    expect((await alice.get("/api/progress")).body.progress.skills).toEqual([
      "React",
    ]);
    expect(b.body.user.id).not.toBe(a.body.user.id);
  }, 30000);
  it("rejects duplicate users and bcrypt byte truncation", async () => {
    expect(
      (
        await request(app)
          .post("/api/auth/register")
          .send({ name: "Duplicate", email: "alice@example.test", password })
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
  it("creates verified Google accounts and persists their identity", async () => {
    vi.mocked(verifyProviderToken).mockResolvedValue(
      identity("google-user", "google.com", "google@example.test"),
    );
    const agent = request.agent(app);
    const r = await agent
      .post("/api/auth/firebase")
      .send({ idToken: "verified-test-token" });
    expect(r.status).toBe(200);
    expect(r.body.user.providers).toContain("google.com");
    expect((await agent.get("/api/session")).body.user.id).toBe(r.body.user.id);
    expect(
      (await User.findOne({ firebaseUid: "google-user" })).password,
    ).toBeUndefined();
  });
  it("never silently merges an existing email account with a new Google identity", async () => {
    vi.mocked(verifyProviderToken).mockResolvedValue(
      identity("alice-google", "google.com", "alice@example.test"),
    );
    expect(
      (
        await request(app)
          .post("/api/auth/firebase")
          .send({ idToken: "verified-test-token" })
      ).status,
    ).toBe(409);
    const alice = request.agent(app);
    await alice
      .post("/api/auth/login")
      .send({ email: "alice@example.test", password });
    const link = await alice
      .post("/api/auth/link")
      .send({ idToken: "verified-test-token" });
    expect(link.status).toBe(200);
    expect(link.body.user.providers).toEqual(
      expect.arrayContaining(["password", "google.com"]),
    );
    expect(link.body.progress.skills).toEqual(["React"]);
    const bob = request.agent(app);
    await bob
      .post("/api/auth/login")
      .send({ email: "bob@example.test", password });
    expect(
      (
        await bob
          .post("/api/auth/link")
          .send({ idToken: "verified-test-token" })
      ).status,
    ).toBe(409);
  });
  it("requires verified and recent Google sign-in and rejects unsupported providers", async () => {
    vi.mocked(verifyProviderToken).mockResolvedValue({
      ...identity("unverified", "google.com", "unverified@example.test"),
      email_verified: false,
    });
    expect(
      (
        await request(app)
          .post("/api/auth/firebase")
          .send({ idToken: "verified-test-token" })
      ).status,
    ).toBe(401);
    vi.mocked(verifyProviderToken).mockResolvedValue({
      ...identity("old", "google.com", "old@example.test"),
      auth_time: Math.floor(Date.now() / 1000) - 600,
    });
    expect(
      (
        await request(app)
          .post("/api/auth/firebase")
          .send({ idToken: "verified-test-token" })
      ).status,
    ).toBe(401);
    vi.mocked(verifyProviderToken).mockResolvedValue(
      identity("anonymous", "anonymous"),
    );
    expect(
      (
        await request(app)
          .post("/api/auth/firebase")
          .send({ idToken: "verified-test-token" })
      ).status,
    ).toBe(400);
  });
  it("requires a recent app session before linking another identity", async () => {
    const carol = request.agent(app);
    const r = await register(carol, "Carol", "carol@example.test");
    await Session.updateMany(
      { userId: r.body.user.id },
      { $set: { createdAt: new Date(Date.now() - 600000) } },
    );
    vi.mocked(verifyProviderToken).mockResolvedValue(
      identity("carol-google", "google.com", "carol@example.test"),
    );
    expect(
      (
        await carol
          .post("/api/auth/link")
          .send({ idToken: "verified-test-token" })
      ).status,
    ).toBe(401);
    expect((await carol.get("/api/session")).status).toBe(200);
  });
  it("keeps phone sign-in disabled until SMS is explicitly enabled", async () => {
    vi.mocked(verifyProviderToken).mockResolvedValue(
      identity("phone-user", "phone"),
    );
    process.env.PHONE_AUTH_ENABLED = "false";
    expect(
      (
        await request(app)
          .post("/api/auth/firebase")
          .send({ idToken: "verified-test-token" })
      ).status,
    ).toBe(503);
    process.env.PHONE_AUTH_ENABLED = "true";
    const r = await request(app)
      .post("/api/auth/firebase")
      .send({ idToken: "verified-test-token" });
    expect(r.status).toBe(200);
    expect(r.body.user.phoneNumber).toBe("+15555550101");
    delete process.env.PHONE_AUTH_ENABLED;
  });
});
