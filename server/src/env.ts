import { z } from "zod";

const schema = z
  .object({
    PORT: z.coerce.number().int().positive().default(4000),
    MONGODB_URI: z.string().min(1).default("mongodb://127.0.0.1:27017/hintloop"),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    // Signs the session cookie. Set a long random value in production.
    SESSION_SECRET: z.string().min(32, "Use at least 32 characters.").default("dev-only-insecure-session-secret-change-me"),
  })
  .refine((e) => e.NODE_ENV !== "production" || process.env.SESSION_SECRET !== undefined, {
    message: "SESSION_SECRET must be set in production.",
    path: ["SESSION_SECRET"],
  });

// Fails at startup with a clear message instead of failing later inside a request.
export const env = schema.parse(process.env);
