import { describe, it } from "vitest";

// Milestone 1. Turn each todo into a real test, then make it pass.
// For a throwaway database in tests: npm i -D mongodb-memory-server -w server
describe("auth", () => {
  it.todo("POST /api/auth/register creates a user and never returns passwordHash");
  it.todo("register ignores role: 'instructor' in the body and always creates a student");
  it.todo("register returns 409 when the email exists, even with different letter case");
  it.todo("register returns 400 with field errors for a bad email or short password");
  it.todo("POST /api/auth/login sets an httpOnly, SameSite=Lax cookie");
  it.todo("login gives the same 401 message for a wrong password and an unknown email");
  it.todo("login rejects { email: { $ne: null } } with 400");
  it.todo("GET /api/auth/me returns the current user, or 401 without a cookie");
  it.todo("POST /api/auth/logout clears the cookie");
  it.todo("requireRole('instructor') returns 403 for a student");
});
