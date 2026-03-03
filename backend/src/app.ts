import express from "express";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import session from "express-session";
import { RedisStore } from "connect-redis";

import { ENV } from "./config/env";
import { errorHandler } from "./middlewares/error.middleware";
import { redisClient } from "./config/redis";

import authRouter from "./routes/auth.routes";
import spaceRouter from "./routes/space.routes";
import notesRouter from "./routes/notes.routes";
import tasksRouter from "./routes/task.routes";
import messageRouter from "./routes/message.routes";

const app = express();

// Middleware
app.use(helmet());
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

// --- Session Middleware ---
export const sessionMiddleware = session({
  name: "sid",
  store: new RedisStore({
    client: redisClient,
    prefix: "sess:",
  }),
  secret: ENV.SESSION_SECRET || "supersecret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: ENV.NODE_ENV === "production",
    maxAge: 1000 * 60 * 60 * 24, // 1 day
    sameSite: ENV.NODE_ENV === "production" ? "none" : "lax",
  },
});

// Apply session middleware
app.use(sessionMiddleware);

// Routes
app.get("/", (_, res) => res.json({ status: "ok", env: ENV.NODE_ENV }));

app.use("/api/auth", authRouter);
app.use("/api/spaces", spaceRouter);
app.use("/api/notes", notesRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/messages", messageRouter);

// Error middleware
app.use(errorHandler);

export default app;
