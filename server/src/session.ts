import { createHmac, timingSafeEqual } from "node:crypto";
import type { Response } from "express";
import { env } from "./env.js";

export const SESSION_COOKIE = "hintproof_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const sign = (payload: string) => createHmac("sha256", env.SESSION_SECRET).update(payload).digest("base64url");

/** Creates a signed token in the form "<payload>.<signature>". The payload holds the user id and expiry. */
export function createSessionToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp: Date.now() + SESSION_TTL_MS })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

/** Returns the user id if the token is genuine and not expired, otherwise null. */
export function verifySessionToken(token: string): string | null {
  const [payload, signature, ...rest] = token.split(".");
  if (!payload || !signature || rest.length > 0) return null;

  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

  try {
    const { sub, exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { sub?: unknown; exp?: unknown };
    return typeof sub === "string" && typeof exp === "number" && exp > Date.now() ? sub : null;
  } catch {
    return null;
  }
}

export function setSessionCookie(res: Response, userId: string): void {
  res.cookie(SESSION_COOKIE, createSessionToken(userId), {
    httpOnly: true, // JavaScript in the page cannot read it.
    sameSite: "lax",
    secure: env.NODE_ENV === "production", // Plain http is allowed only in development.
    maxAge: SESSION_TTL_MS,
    path: "/",
  });
}
