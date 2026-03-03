import { Server } from "socket.io";
import { AuthenticatedSocket } from "./socket";
import logger from "../utils/logger";

/**
 * Handles real-time task per space
 */
export const taskSocket = (_io: Server, socket: any) => {
  const authSocket = socket as AuthenticatedSocket;
  const userId = authSocket.request.session?.userId;
  const username = authSocket.request.session?.username;

  if (!userId) {
    logger.warn("Socket connection without userId, disconnecting");
    socket.disconnect(true);
    return;
  }

  logger.info(`User connected to task socket: ${username} (${userId})`);

  /**
   * Join a specific task space to listen for task events
   */
  socket.on("join-task-space", (spaceId: string) => {
    logger.info(`User ${username} joined note space ${spaceId}`);
    socket.join(spaceId);
  });

  /**
   * Leave a task space
   */
  socket.on("leave-task-space", (spaceId: string) => {
    logger.info(`User ${username} left task space ${spaceId}`);
    socket.leave(spaceId);
  });

  /**
   * Handle disconnect
   */
  socket.on("disconnect", () => {
    logger.info(`User disconnected from notes socket: ${username} (${userId})`);
  });
};
