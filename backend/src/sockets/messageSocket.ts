import { Server } from "socket.io";
import { Message } from "../models/Message";
import { AuthenticatedSocket } from "./socket";
import logger from "../utils/logger";

interface MessagePayload {
  spaceId: string;
  message: string;
}

// Structure: { [spaceId]: Set<userId> }
const onlineUsersMap = new Map<string, Set<string>>();
// Maps userId -> username
const userNamesById = new Map<string, string>();
// Maps userId -> socket.id for emitting to individual users
const socketsByUserId = new Map<string, string>();

export const messageSocket = (io: Server, socket: any) => {
  const authSocket = socket as AuthenticatedSocket;
  const userId = authSocket.request.session?.userId;
  const username = authSocket.request.session?.username;

  if (!userId || !username) {
    logger.warn("Socket tried to connect without a valid session");
    socket.disconnect();
    return;
  }

  // Store the user's username and socket.id
  userNamesById.set(userId, username);
  socketsByUserId.set(userId, socket.id);

  const joinedSpaces = new Set<string>();

  /**
   * Join a space
   */
  socket.on("join-space", async (spaceId: string) => {
    if (!spaceId) return;
    socket.join(spaceId);
    joinedSpaces.add(spaceId);

    // Mark all messages in this space as read by this user
    await Message.updateMany(
      { spaceId, readBy: { $ne: userId } },
      { $push: { readBy: userId } }
    );

    // Send updated unread count for this space
    const unreadCount = await Message.countDocuments({
      spaceId,
      readBy: { $ne: userId },
    });
    socket.emit("unread-count", { spaceId, unreadCount });

    // Update online users map
    if (!onlineUsersMap.has(spaceId)) onlineUsersMap.set(spaceId, new Set());
    onlineUsersMap.get(spaceId)!.add(userId);

    const userIds = Array.from(onlineUsersMap.get(spaceId)!);
    const users = userIds.map((id) => userNamesById.get(id));
    io.to(spaceId).emit("online-users", { users });

    logger.info(`👤 User ${userId} (${username}) joined space ${spaceId}`);
  });

  /**
   * Leave a space
   */
  socket.on("leave-space", (spaceId: string) => {
    socket.leave(spaceId);
    joinedSpaces.delete(spaceId);

    const users = onlineUsersMap.get(spaceId);
    if (users) {
      users.delete(userId);
      if (users.size === 0) onlineUsersMap.delete(spaceId);
      else {
        const usernames = Array.from(users).map((id) => userNamesById.get(id));
        io.to(spaceId).emit("online-users", { users: usernames });
      }
    }

    logger.info(`👤 User ${userId} (${username}) left space ${spaceId}`);
  });

  /**
   * Handle sending a message
   */
  socket.on("send-message", async (payload: MessagePayload) => {
    try {
      const { spaceId, message } = payload;
      if (!spaceId || !message?.trim()) {
        logger.warn("Invalid message payload");
        return;
      }

      const savedMessage = await Message.create({
        spaceId,
        senderId: userId,
        message: message.trim(),
        readBy: [userId], // mark as read by sender
      });

      const formattedMessage = {
        _id: savedMessage._id,
        spaceId: savedMessage.spaceId,
        senderId: savedMessage.senderId,
        message: savedMessage.message,
        createdAt: savedMessage.createdAt,
      };

      // Broadcast message to everyone in the space
      io.to(spaceId).emit("new-message", formattedMessage);

      // Update unread counts for other users in the space
      const spaceUsers = Array.from(onlineUsersMap.get(spaceId) || []);
      for (const uid of spaceUsers) {
        if (uid === userId) continue;
        const count = await Message.countDocuments({
          spaceId,
          readBy: { $ne: uid },
        });

        const socketId = socketsByUserId.get(uid);
        if (socketId)
          io.to(socketId).emit("unread-count", { spaceId, unreadCount: count });
      }

      logger.info(`💬 Message sent in space ${spaceId} by user ${userId}`);
    } catch (err) {
      logger.error("❌ Failed to send message", err);
    }
  });

  /**
   * Typing indicators
   */
  socket.on("typing", (spaceId: string) => {
    socket.to(spaceId).emit("user-typing", { username });
  });
  socket.on("stop-typing", (spaceId: string) => {
    socket.to(spaceId).emit("user-stop-typing", { username });
  });

  /**
   * Handle disconnect
   */
  socket.on("disconnect", () => {
    joinedSpaces.forEach((spaceId) => {
      const users = onlineUsersMap.get(spaceId);
      if (users) {
        users.delete(userId);
        if (users.size === 0) onlineUsersMap.delete(spaceId);
        else {
          const usernames = Array.from(users).map((id) =>
            userNamesById.get(id)
          );
          io.to(spaceId).emit("online-users", { users: usernames });
        }
      }
    });

    userNamesById.delete(userId);
    socketsByUserId.delete(userId);

    logger.info(`❌ User ${userId} (${username}) disconnected`);
  });
};
