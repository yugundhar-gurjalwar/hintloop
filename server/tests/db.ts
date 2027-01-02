import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

let memoryServer: MongoMemoryServer | undefined;

// Uses a throwaway database, never the one in .env, because tests delete data.
// Set TEST_MONGODB_URI to use a test database that is already running.
export async function startTestDb() {
  let uri = process.env.TEST_MONGODB_URI;
  if (!uri) {
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri("hintproof_test");
  }
  await mongoose.connect(uri);
}

export async function stopTestDb() {
  await mongoose.disconnect();
  await memoryServer?.stop();
}
