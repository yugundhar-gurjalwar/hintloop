import mongoose, { type HydratedDocument, type InferSchemaType } from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    // The unique index is what really prevents duplicate accounts.
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false keeps the hash out of every query unless we ask for it.
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["student", "instructor"], required: true, default: "student" },
  },
  { timestamps: true },
);

export type UserDocument = HydratedDocument<InferSchemaType<typeof userSchema>>;

export const User = mongoose.model("User", userSchema);

/** The only user fields that may leave the API. */
export function toPublicUser(user: UserDocument) {
  return { id: user.id as string, name: user.name, email: user.email, role: user.role };
}
