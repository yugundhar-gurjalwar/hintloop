import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import { env } from "./env.js";
import { HttpError } from "./errors.js";
import { errorHandler } from "./middleware/error.js";
import { authRouter } from "./routes/auth.js";
import { exercisesRouter } from "./routes/exercises.js";

const clientDist = fileURLToPath(new URL("../../client/dist", import.meta.url));

// Builds the app without opening a port, so tests can use it directly.
export function createApp() {
  const app = express();

  // Tells Express how many proxies to trust when it works out a visitor's IP address.
  app.set("trust proxy", env.TRUST_PROXY_HOPS);

  app.use(helmet());
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => {
    const connected = mongoose.connection.readyState === mongoose.ConnectionStates.connected;
    res.json({ status: "ok", db: connected ? "connected" : "disconnected" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/exercises", exercisesRouter);

  app.use("/api", (req) => {
    throw new HttpError(404, "NOT_FOUND", `No route for ${req.method} ${req.originalUrl}`);
  });

  // In production one server serves both the API and the built React app.
  if (existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get("/{*path}", (_req, res) => {
      res.sendFile("index.html", { root: clientDist });
    });
  }

  app.use(errorHandler);
  return app;
}
