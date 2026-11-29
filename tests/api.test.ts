import { describe, it, expect } from "vitest";
import request from "supertest";
import { app } from "../server/app";
describe("API boundaries", () => {
  it("reports health without leaking credentials", async () => {
    const r = await request(app).get("/api/health");
    expect(r.status).toBe(200);
    expect(r.body).not.toHaveProperty("secret");
  });
  it("protects private progress", async () =>
    expect((await request(app).get("/api/progress")).status).toBe(401));
  it("rejects invalid registration input", async () =>
    expect(
      (
        await request(app)
          .post("/api/auth/register")
          .send({ email: "bad", password: "123" })
      ).status,
    ).toBe(400));
  it("rejects foreign origins", async () =>
    expect(
      (
        await request(app)
          .post("/api/logout")
          .set("Origin", "https://evil.example")
      ).status,
    ).toBe(403));
  it("rejects forged sessions", async () =>
    expect(
      (await request(app).get("/api/progress").set("Cookie", "session=fake"))
        .status,
    ).toBe(401));
});
