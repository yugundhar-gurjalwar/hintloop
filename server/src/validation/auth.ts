import { z } from "zod";

// z.object drops unknown keys, so a "role" sent by the client never gets through.
export const registerSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80, "Use 80 characters or fewer."),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    // bcrypt ignores everything after 72 bytes, so reject it instead of silently cutting it.
    .refine((value) => Buffer.byteLength(value) <= 72, "Use a shorter password (72 bytes at most)."),
});
