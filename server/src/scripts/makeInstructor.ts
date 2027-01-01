import mongoose from "mongoose";
import { env } from "../env.js";
import { User } from "../models/user.js";

// Usage: npm run make-instructor -w server someone@example.com
// This is a script and not an API route, so nobody can promote themselves through the website.
const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error("Add the email of a registered user, for example: asha@example.com");
  process.exit(1);
}

try {
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const user = await User.findOneAndUpdate({ email }, { role: "instructor" });

  if (user) {
    console.log(`${email} is now an instructor in the "${mongoose.connection.name}" database.`);
  } else {
    console.error(`No user with the email ${email} in the "${mongoose.connection.name}" database. Register first.`);
    process.exitCode = 1;
  }
} catch (err) {
  console.error(`Could not update the user: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
