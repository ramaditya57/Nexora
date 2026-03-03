import { Server, Socket } from "socket.io";
import http from "http";
import { Express } from "express";
import logger from "../utils/logger";
import { messageSocket } from "./messageSocket";
import { sessionMiddleware } from "../app";
import { notificationSocket } from "./notificationSocket";
import { notesSocket } from "./notesSocket";
import { taskSocket } from "./taskSocket";

export interface AuthenticatedSocket extends Socket {
  request: Socket["request"] & {
    session: import("express-session").Session &
      import("express-session").SessionData;
  };
}

let io: Server;

export const initSocket = (server: http.Server, _app: Express): Server => {
  if (io) return io;

  io = new Server(server, {
    cors: {
      origin: "http://localhost:3000",
      credentials: true,
    },
  });

  // Wrap Express middleware to be compatible with Socket.IO
  const wrap = (middleware: any) => (socket: Socket, next: any) =>
    middleware(socket.request, {} as any, next);

  io.use(wrap(sessionMiddleware));

  // Socket authentication via session
  io.use((socket, next) => {
    const authSocket = socket as AuthenticatedSocket;
    const userId = authSocket.request.session?.userId;
    if (!userId) {
      logger.warn("Unauthorized socket connection attempt");
      return next(new Error("Unauthorized"));
    }
    next();
  });

  // On new connection
  io.on("connection", (socket) => {
    const authSocket = socket as AuthenticatedSocket;
    const userId = authSocket.request.session?.userId;
    logger.info(`User connected: ${userId} (${socket.id})`);

    messageSocket(io, socket);
    notificationSocket(io, socket);
    notesSocket(io, socket);
    taskSocket(io, socket);

    socket.on("disconnect", (reason) => {
      logger.info(`❌ User disconnected: ${userId} (${reason})`);
    });
  });

  return io;
};

// Return sthe initialized socket.IO instance
export const getIO = (): Server => {
  if (!io)
    throw new Error("Socket.IO not initialized — call initSocket() first.");
  return io;
};
