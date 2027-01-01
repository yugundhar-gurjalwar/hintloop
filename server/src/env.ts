import { z } from "zod";

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().min(1).default("mongodb://127.0.0.1:27017/hintloop"),
});

// Fails at startup with a clear message instead of failing later inside a request.
export const env = schema.parse(process.env);
