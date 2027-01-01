import type { Request } from "express";
import { ipKeyGenerator, rateLimit, type Options } from "express-rate-limit";
import { HttpError } from "../errors.js";

const MINUTE = 60 * 1000;

const shared: Partial<Options> = {
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new HttpError(429, "TOO_MANY_REQUESTS", "Too many attempts. Please wait a while and try again."));
  },
};

const ipOf = (req: Request) => ipKeyGenerator(req.ip ?? "unknown");

function emailOf(req: Request): string {
  const email: unknown = req.body?.email;
  return typeof email === "string" ? email.trim().toLowerCase().slice(0, 254) : "";
}

// Counts are kept in memory, which is enough for one server. Several servers would need a shared store.

/**
 * Two limits on failed logins:
 * 1. One network guessing one account. Using the network AND the email means an attacker elsewhere
 *    can't lock the real owner out.
 * 2. One network trying many accounts. This one is high, because a whole class can share one address.
 */
export const createLoginLimiters = () => [
  rateLimit({
    ...shared,
    windowMs: 15 * MINUTE,
    limit: 10,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => `${ipOf(req)}|${emailOf(req)}`,
  }),
  rateLimit({ ...shared, windowMs: 15 * MINUTE, limit: 100, skipSuccessfulRequests: true, keyGenerator: ipOf }),
];

export const createRegisterLimiter = () =>
  rateLimit({ ...shared, windowMs: 60 * MINUTE, limit: 100, keyGenerator: ipOf });
