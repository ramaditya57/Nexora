import { Server } from "socket.io";
import { AuthenticatedSocket } from "./socket";
import logger from "../utils/logger";
import { Notification } from "../models/Notification";
import { Space } from "../models/Space";
import { Task } from "../models/Task";
/**
 * Handles per-user real-time notifications
 */
export const notificationSocket = (_io: Server, socket: any) => {
  const authSocket = socket as AuthenticatedSocket;
  const userId = authSocket.request.session?.userId;
  const username = authSocket.request.session?.username;

  if (!userId) {
    logger.warn("Socket connection without userId, disconnecting");
    socket.disconnect(true);
    return;
  }

  logger.info(`User connected to notification socket: ${username} (${userId})`);

  // Join a room for this user (for personal notifications)
  socket.join(userId);

  socket.on("fetch_notifications", async () => {
    try {
      // Fetch notifications for the logged-in user
      const notifications = await Notification.find({ userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(); // lean() to easily modify objects

      // Collect all unique space and task IDs
      const spaceIds = notifications.map((n) => n.metadata.spaceId);
      const taskIds = notifications
        .filter((n) => n.metadata.taskId)
        .map((n) => n.metadata.taskId);

      // Fetch spaces and tasks in batch
      const [spaces, tasks] = await Promise.all([
        Space.find({ _id: { $in: spaceIds } })
          .select("name")
          .lean(),
        taskIds.length
          ? Task.find({ _id: { $in: taskIds } })
              .select("title")
              .lean()
          : [],
      ]);

      const spaceMap = new Map(spaces.map((s) => [s._id.toString(), s.name]));
      const taskMap = new Map(tasks.map((t) => [t._id.toString(), t.title]));

      // Enhance notifications metadata
      const enhanced = notifications.map((n) => {
        const spaceName = spaceMap.get(n.metadata.spaceId.toString()) || null;
        const taskTitle = n.metadata.taskId
          ? taskMap.get(n.metadata.taskId.toString()) || null
          : null;

        // Preserve joinUser from DB
        const joinUser = n.metadata.joinUser ? n.metadata.joinUser : undefined;

        const enhancedMetadata: any = {
          ...n.metadata,
          spaceName,
          taskTitle,
          joinUser, // now included exactly like createNotification
        };

        return {
          ...n,
          metadata: enhancedMetadata,
        };
      });

      // Emit the notifications list in the same format as createNotification
      socket.emit("notifications_list", enhanced);
    } catch (err) {
      logger.error("Error fetching notifications", err);
    }
  });

  /**
   * Mark notification as read
   */
  socket.on("mark_as_read", async (notificationId: string) => {
    try {
      console.log(notificationId);
      await Notification.updateOne(
        { _id: notificationId, userId },
        { isRead: true }
      );
      socket.emit("notification_read", notificationId);
    } catch (err) {
      logger.error("Error marking notification as read", err);
    }
  });

  /**
   * Optional: clear all notifications
   */
  socket.on("clear_notifications", async () => {
    try {
      await Notification.deleteMany({ userId });
      socket.emit("notifications_cleared");
    } catch (err) {
      logger.error("Error clearing notifications", err);
    }
  });

  /**
   * Handle disconnect
   */
  socket.on("disconnect", () => {
    logger.info(
      `User disconnected from notification socket: ${username} (${userId})`
    );
    socket.leave(userId);
  });
};
