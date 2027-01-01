import type { RequestHandler } from "express";
import { HttpError } from "../errors.js";
import { User } from "../models/user.js";
import { SESSION_COOKIE, verifySessionToken } from "../session.js";

/** Allows signed-in users only, and puts the user in res.locals.user. */
export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = req.cookies[SESSION_COOKIE];
  const userId = typeof token === "string" ? verifySessionToken(token) : null;
  const user = userId ? await User.findById(userId) : null;

  if (!user) {
    throw new HttpError(401, "NOT_SIGNED_IN", "Please sign in.");
  }

  res.locals.user = user;
  next();
};

/** Allows one role only. Use it after requireAuth. */
export function requireRole(role: "student" | "instructor"): RequestHandler {
  return (_req, res, next) => {
    if (res.locals.user.role !== role) {
      throw new HttpError(403, "FORBIDDEN", "You don't have access to this.");
    }
    next();
  };
}