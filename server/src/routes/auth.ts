import bcrypt from "bcryptjs";
import { Router } from "express";
import { HttpError } from "../errors.js";
import { toPublicUser, User } from "../models/user.js";
import { registerSchema } from "../validation/auth.js";

const BCRYPT_COST = 12;
const MONGO_DUPLICATE_KEY = 11000;

export const authRouter = Router();

// Express 5 sends errors from async handlers to errorHandler, so no try/catch wrapper is needed.
authRouter.post("/register", async (req, res) => {
  const { name, email, password } = registerSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  try {
    const user = await User.create({ name, email, passwordHash, role: "student" });
    res.status(201).json({ user: toPublicUser(user) });
  } catch (err) {
    if (isDuplicateKey(err)) {
      throw new HttpError(409, "EMAIL_TAKEN", "An account with this email already exists.");
    }
    throw err;
  }
});

function isDuplicateKey(err: unknown): boolean {
  return err instanceof Error && "code" in err && err.code === MONGO_DUPLICATE_KEY;
}
