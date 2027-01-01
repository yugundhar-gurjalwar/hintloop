import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { errorHandler } from "../src/middleware/error.js";
import { createLoginLimiters } from "../src/middleware/rateLimit.js";

// A tiny app with a fake login, so the test doesn't wait for bcrypt or need a database.
function createTestApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json());
  app.post("/login", ...createLoginLimiters(), (req, res) => {
    res.sendStatus(req.body.password === "right" ? 200 : 401);
  });
  app.use(errorHandler);
  return app;
}

describe("login limits", () => {
  let app: express.Express;
  beforeEach(() => {
    app = createTestApp();
  });

  const login = (email: string, password: string, ip = "203.0.113.1") =>
    request(app).post("/login").set("X-Forwarded-For", ip).send({ email, password });

  async function failTenTimes() {
    for (let i = 0; i < 10; i++) expect((await login("asha@example.com", "wrong")).status).toBe(401);
  }

  it("blocks the 11th failed attempt on one account, in any letter case", async () => {
    await failTenTimes();
    const res = await login("ASHA@example.com", "right");

    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe("TOO_MANY_REQUESTS");
  });

  it("does not block other accounts, or the same account from another network", async () => {
    await failTenTimes();

    expect((await login("ravi@example.com", "right")).status).toBe(200);
    expect((await login("asha@example.com", "right", "203.0.113.2")).status).toBe(200);
  });

  it("does not count successful logins", async () => {
    for (let i = 0; i < 15; i++) expect((await login("asha@example.com", "right")).status).toBe(200);
  });

  it("blocks one network that tries more than 100 accounts", async () => {
    for (let i = 0; i < 100; i++) await login(`user${i}@example.com`, "wrong");

    expect((await login("new@example.com", "wrong")).status).toBe(429);
  });
});
