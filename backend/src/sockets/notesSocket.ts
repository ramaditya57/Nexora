import { Server } from "socket.io";
import { AuthenticatedSocket } from "./socket";
import logger from "../utils/logger";

/**
 * Handles real-time notes per space
 */
export const notesSocket = (_io: Server, socket: any) => {
  const authSocket = socket as AuthenticatedSocket;
  const userId = authSocket.request.session?.userId;
  const username = authSocket.request.session?.username;

  if (!userId) {
    logger.warn("Socket connection without userId, disconnecting");
    socket.disconnect(true);
    return;
  }

  logger.info(`User connected to notes socket: ${username} (${userId})`);

  /**
   * Join a specific note space to listen for note events
   */
  socket.on("join-note-space", (spaceId: string) => {
    logger.info(`User ${username} joined note space ${spaceId}`);
    socket.join(spaceId);
  });

  /**
   * Leave a note space
   */
  socket.on("leave-note-space", (spaceId: string) => {
    logger.info(`User ${username} left note space ${spaceId}`);
    socket.leave(spaceId);
  });

  /**
   * Handle disconnect
   */
  socket.on("disconnect", () => {
    logger.info(`User disconnected from notes socket: ${username} (${userId})`);
  });
};
