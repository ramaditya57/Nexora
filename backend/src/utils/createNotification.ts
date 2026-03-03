import { Types } from "mongoose";
import logger from "./logger";
import { MNotification, Notification } from "../models/Notification";
import { Space } from "../models/Space";
import { Task } from "../models/Task";
import { getIO } from "../sockets/socket";

type NotificationType =
  | "membership_added"
  | "task_assigned"
  | "task_deleted"
  | "task_status_updated";

interface NotificationPayload {
  userId: Types.ObjectId | string; // recipient
  type: NotificationType;
  metadata: {
    spaceId: Types.ObjectId | string;
    role?: "owner" | "member";
    taskId?: Types.ObjectId | string;
    assignedBy?: Types.ObjectId | string;
  };
  joinUserInfo?: { id: Types.ObjectId | string; username: string }; // optional: joining user info
  taskTitle?: string; // optional explicit task title (when task is deleted )
  taskStatus?: string; // optional ( only when notification for status is changed )
}

export async function createNotification(
  payload: NotificationPayload
): Promise<MNotification | null> {
  try {
    const { userId, type, metadata, joinUserInfo, taskTitle, taskStatus } =
      payload;

    // 1️⃣ Store notification in DB including joinUser if provided
    const notification = await Notification.create({
      userId: new Types.ObjectId(userId),
      type,
      metadata: {
        spaceId: new Types.ObjectId(metadata.spaceId),
        role: metadata.role,
        taskId: metadata.taskId
          ? new Types.ObjectId(metadata.taskId)
          : undefined,
        assignedBy: metadata.assignedBy
          ? new Types.ObjectId(metadata.assignedBy)
          : undefined,
        joinUser: joinUserInfo
          ? {
              id: new Types.ObjectId(joinUserInfo.id),
              username: joinUserInfo.username || "username",
            }
          : undefined,
      },
      isRead: false,
      createdAt: new Date(),
    });

    // 2️⃣ Enrich metadata for frontend
    const space = await Space.findById(metadata.spaceId).select("name");

    // Determine task title
    let fetchedTaskTitle: string | null = null;
    if (taskTitle) {
      fetchedTaskTitle = taskTitle;
    } else if (metadata.taskId) {
      const task = await Task.findById(metadata.taskId).select("title");
      fetchedTaskTitle = task?.title || null;
    }

    const enhancedMetadata: any = {
      ...notification.metadata,
      spaceName: space?.name || null,
      taskTitle: fetchedTaskTitle,
      ...(type === "task_status_updated" && { taskStatus }),
    };

    const enrichedNotification = {
      ...notification.toObject(),
      metadata: enhancedMetadata,
    };

    // 3️⃣ Emit to frontend
    try {
      const io = getIO();
      io.to(String(userId)).emit("new_notification", enrichedNotification);
    } catch (socketError) {
      logger.error("Socket emission failed:", socketError);
    }

    return notification;
  } catch (error) {
    logger.error("Failed to create notification:", error);
    return null;
  }
}
