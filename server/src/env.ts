import { randomBytes } from "node:crypto";
import { z } from "zod";

const schema = z
  .object({
    PORT: z.coerce.number().int().positive().default(4000),
    MONGODB_URI: z.string().min(1).default("mongodb://127.0.0.1:27017/hintproof"),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    // Signs the session cookie. Without one, a random secret is used and a restart signs everyone out.
    // There is no fixed default: this repo is public, so anyone could use it to forge a session.
    SESSION_SECRET: z
      .string()
      .min(32, "Use at least 32 characters.")
      .default(() => randomBytes(32).toString("hex")),
  })
  .refine((e) => e.NODE_ENV !== "production" || process.env.SESSION_SECRET !== undefined, {
    message: "SESSION_SECRET must be set in production.",
    path: ["SESSION_SECRET"],
  });

// Fails at startup with a clear message instead of failing later inside a request.
export const env = schema.parse(process.env);
