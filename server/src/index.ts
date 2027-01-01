import mongoose from "mongoose";
import { createApp } from "./app.js";
import { env } from "./env.js";

const server = createApp().listen(env.PORT, (err?: Error) => {
  if (err) {
    console.error(`Could not start on port ${env.PORT}: ${err.message}`);
    process.exit(1);
  }
  console.log(`API ready on http://localhost:${env.PORT}`);
});

mongoose
  .connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => console.log("MongoDB connected"))
  .catch((err: Error) => {
    console.error(`MongoDB connection failed: ${err.message}`);
    console.error("Check MONGODB_URI in server/.env, then restart.");
  });

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  });
}
