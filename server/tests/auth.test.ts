import bcrypt from "bcryptjs";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { User } from "../src/models/user.js";
import { startTestDb, stopTestDb } from "./db.js";

const app = createApp();
const asha = { name: "Asha", email: "asha@example.com", password: "correct-horse" };

const register = (body: object) => request(app).post("/api/auth/register").send(body);
const login = (body: object) => request(app).post("/api/auth/login").send(body);

beforeAll(async () => {
  await startTestDb();
  await User.init(); // Wait for the unique index before testing duplicates.
}, 300_000); // The first run may download MongoDB.

afterAll(stopTestDb);

beforeEach(async () => {
  await User.deleteMany({});
});

describe("POST /api/auth/register", () => {
  it("creates a user and never returns passwordHash", async () => {
    const res = await register(asha);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      user: { id: expect.any(String), name: "Asha", email: "asha@example.com", role: "student" },
    });
  });

  it("stores a bcrypt hash, not the password", async () => {
    await register(asha);

    const user = await User.findOne({ email: asha.email }).select("+passwordHash").orFail();
    expect(user.passwordHash).not.toContain(asha.password);
    expect(await bcrypt.compare(asha.password, user.passwordHash)).toBe(true);
  });

  it("ignores role: 'instructor' in the body and always creates a student", async () => {
    const res = await register({ ...asha, role: "instructor" });

    expect(res.status).toBe(201);
    const user = await User.findOne({ email: asha.email }).orFail();
    expect(user.role).toBe("student");
  });

  it("returns 409 when the email exists, even with different letter case", async () => {
    await register(asha);
    const res = await register({ ...asha, email: "ASHA@Example.com" });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EMAIL_TAKEN");
    expect(await User.countDocuments()).toBe(1);
  });

  it("creates one account when two identical requests arrive together", async () => {
    const results = await Promise.all([register(asha), register(asha)]);

    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await User.countDocuments()).toBe(1);
  });

  it("returns 400 with field errors for a bad email or short password", async () => {
    const res = await register({ name: "Asha", email: "not-an-email", password: "short" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    const paths = res.body.error.fields.map((f: { path: string }) => f.path);
    expect(paths.sort()).toEqual(["email", "password"]);
    expect(await User.countDocuments()).toBe(0);
  });

  it("returns 400 when there is no body", async () => {
    const res = await request(app).post("/api/auth/register");
    expect(res.status).toBe(400);
  });
});

describe("login and sessions", () => {
  const login = (body: object) => request(app).post("/api/auth/login").send(body);

  it("POST /api/auth/login sets an httpOnly, SameSite=Lax cookie", async () => {
    await register(asha);
    const res = await login({ email: asha.email, password: asha.password });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      user: { id: expect.any(String), name: "Asha", email: "asha@example.com", role: "student" },
    });
    const cookie = (res.headers["set-cookie"] as unknown as string[]).find((c) => c.startsWith("hintloop_session="));
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
  });

  it("gives the same 401 message for a wrong password and an unknown email", async () => {
  await register(asha);
  const wrongPassword = await login({ email: asha.email, password: "wrong-password" });
  const unknownEmail = await login({ email: "nobody@example.com", password: asha.password });

  expect(wrongPassword.status).toBe(401);
  expect(unknownEmail.status).toBe(401);
  expect(unknownEmail.body).toEqual(wrongPassword.body);
});

  it("login rejects { email: { $ne: null } } with 400", async () => {
    await register(asha);
    const res = await login({ email: { $ne: null }, password: { $ne: null } });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("logs in with the correct password and never returns passwordHash", async () => {
  await register(asha);
  const res = await login({ email: asha.email, password: asha.password });

  expect(res.status).toBe(200);
  expect(res.body).toEqual({
    user: { id: expect.any(String), name: "Asha", email: "asha@example.com", role: "student" },
    });
  });

it.todo("POST /api/auth/login sets an httpOnly, SameSite=Lax cookie");
it.todo("login rejects { email: { $ne: null } } with 400");
it.todo("GET /api/auth/me returns the current user, or 401 without a cookie");
it.todo("POST /api/auth/logout clears the cookie");
it.todo("requireRole('instructor') returns 403 for a student");
});

