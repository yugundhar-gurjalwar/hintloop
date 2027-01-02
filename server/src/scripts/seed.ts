import mongoose from "mongoose";
import { env } from "../env.js";
import { Exercise } from "../models/exercise.js";
import { User } from "../models/user.js";
import { seedExercises } from "../seed/exercises.js";
import { createExerciseSchema } from "../validation/exercises.js";

// Usage: npm run seed -w server instructor@example.com
// Safe to run again: it skips exercises whose title already exists.
const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error("Add the email of an instructor, who will own the exercises.");
  process.exit(1);
}

try {
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const instructor = await User.findOne({ email, role: "instructor" });
  if (!instructor) throw new Error(`${email} is not an instructor in the "${mongoose.connection.name}" database.`);

  for (const seed of seedExercises) {
    if (await Exercise.exists({ title: seed.title })) {
      console.log(`Skipped: ${seed.title} (already there)`);
      continue;
    }
    await Exercise.create({ ...createExerciseSchema.parse(seed), status: "published", createdBy: instructor._id });
    console.log(`Added:   ${seed.title}`);
  }
} catch (err) {
  console.error(`Could not add the exercises: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
