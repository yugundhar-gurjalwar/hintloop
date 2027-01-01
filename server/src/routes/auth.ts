import bcrypt from "bcryptjs";
import { Router } from "express";
import { HttpError } from "../errors.js";
import { toPublicUser, User } from "../models/user.js";
import { setSessionCookie } from "../session.js";
import { loginSchema, registerSchema } from "../validation/auth.js";

const BCRYPT_COST = 12;
const MONGO_DUPLICATE_KEY = 11000;

// Compared against when the email is unknown, so both failures take about the same time.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_COST);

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

authRouter.post("/login", async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);

  // passwordHash has select: false, so it must be requested explicitly.
  const user = await User.findOne({ email }).select("+passwordHash");
  const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  // Same message for an unknown email and a wrong password, so the API doesn't reveal which emails exist.
  if (!user || !passwordOk) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Incorrect email or password.");
  }

  setSessionCookie(res, user.id as string);
  res.json({ user: toPublicUser(user) });
});

function isDuplicateKey(err: unknown): boolean {
  return err instanceof Error && "code" in err && err.code === MONGO_DUPLICATE_KEY;
}
