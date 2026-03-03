import mongoose from "mongoose";
import { redisClient } from "../config/redis";
import { MTask, Task } from "../models/Task";
import { AppError } from "../utils/errors";
import { User } from "../models/User";
import logger from "../utils/logger";
import { createNotification } from "../utils/createNotification";
import { Types } from "mongoose";
import { Membership } from "../models/Membership";

import { getIO } from "../sockets/socket";
import { SOCKET_EVENTS } from "../utils/socketEvents";

export class TaskService {
  /**Create a new task */
  static async createTask(
    title: string,
    description: string,
    spaceId: string,
    assignedTo: string,
    assignedBy: string,
    status: string,
    priority: string,
    dueDate: Date
  ) {
    const [assignee, assigner] = await Promise.all([
      User.findById(assignedTo).select("username avatar.url"),
      User.findById(assignedBy).select("username avatar.url"),
    ]);

    if (!assignee) throw new AppError("Assignee not found", 404);
    if (!assigner) throw new AppError("Assigner not found", 404);

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const task = new Task({
        title,
        description,
        spaceId,
        assignedTo,
        createdBy: assignedBy,
        status,
        priority,
        dueDate,
      });

      await task.save({ session });

      await session.commitTransaction();

      await redisClient.del(`space:${spaceId}:tasks`);

      try {
        const io = getIO();

        const formattedTask = {
          _id: task._id,
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate,
          spaceId: task.spaceId,
          assignedTo: [
            {
              _id: assignee._id,
              username: assignee.username,
              avatar: { url: assignee.avatar?.url || "" },
            },
          ],
          createdBy: [
            {
              _id: assigner._id,
              username: assigner.username,
              avatar: { url: assigner.avatar?.url || "" },
            },
          ],
        };

        io.to(spaceId.toString()).emit(SOCKET_EVENTS.TASK_CREATED, {
          message: "A new task has been created",
          task: formattedTask,
        });
      } catch (err) {
        logger.error("Socket emission error (TASK_CREATED):", err);
      }

      try {
        await createNotification({
          userId: assignedTo,
          type: "task_assigned",
          metadata: {
            taskId: task._id as Types.ObjectId,
            spaceId: task.spaceId,
            assignedBy: assignedBy,
          },
        });
      } catch (err) {
        logger.warn("Failed to create notification:" + err);
      }

      return { success: true, message: "Task created successfully", task };
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      logger.error("Task creation failed:", error);
      throw new AppError("Failed to create task", 500);
    } finally {
      session.endSession();
    }
  }

  /**Get tasks for a space */
  static async getSpaceTasks(spaceId: string) {
    const cacheKey = `space:${spaceId}:tasks`;
    const cachedTasks = await redisClient.get(cacheKey);
    if (cachedTasks) return { success: true, tasks: JSON.parse(cachedTasks) };

    const tasks = await Task.aggregate([
      { $match: { spaceId: new mongoose.Types.ObjectId(spaceId) } },
      {
        $lookup: {
          from: "users",
          localField: "assignedTo",
          foreignField: "_id",
          as: "assignedTo",
          pipeline: [{ $project: { _id: 1, username: 1, "avatar.url": 1 } }],
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "createdBy",
          foreignField: "_id",
          as: "createdBy",
          pipeline: [{ $project: { _id: 1, username: 1, "avatar.url": 1 } }],
        },
      },
      {
        $project: {
          _id: 1,
          title: 1,
          description: 1,
          status: 1,
          priority: 1,
          dueDate: 1,
          createdBy: 1,
          spaceId: 1,
          assignedTo: 1,
        },
      },
    ]);

    await redisClient.setEx(cacheKey, 1800, JSON.stringify(tasks));
    return { success: true, tasks };
  }

  /**Change task status by whom the task is assignedTo */
  static async changeTaskStatus(
    taskId: string,
    status: string,
    assignedTo: string
  ) {
    const task = await Task.findById(taskId);
    if (!task) throw new AppError("Task not found", 404);
    if (task.assignedTo.toString() !== assignedTo)
      throw new AppError("Unauthorized", 401);

    const assignee = await User.findById(assignedTo).select(
      "username avatar.url"
    );
    const creator = await User.findById(task.createdBy).select(
      "username avatar.url"
    );

    if (!assignee || !creator) throw new AppError("User not found", 404);

    // Update task status
    task.status = status as "todo" | "in-progress" | "done";
    await task.save();

    await redisClient.del(`space:${task.spaceId}:tasks`);

    // Prepare the task object in the format used for task creation
    const formattedTask = {
      _id: task._id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      spaceId: task.spaceId,
      assignedTo: [
        {
          _id: assignee._id,
          username: assignee.username,
          avatar: { url: assignee.avatar?.url || "" },
        },
      ],
      createdBy: [
        {
          _id: creator._id,
          username: creator.username,
          avatar: { url: creator.avatar?.url || "" },
        },
      ],
    };

    try {
      const io = getIO();

      // Emit the updated task status with the full task object
      io.to(task.spaceId.toString()).emit(SOCKET_EVENTS.TASK_STATUS_UPDATED, {
        message: `Task status updated by ${assignee.username}`,
        task: formattedTask, // Send full task object here
      });
    } catch (err) {
      logger.error("Socket emission error (TASK_STATUS_UPDATED):", err);
    }

    await createNotification({
      userId: task.createdBy.toString(),
      type: "task_status_updated",
      metadata: {
        taskId: task._id as Types.ObjectId,
        spaceId: task.spaceId,
        assignedBy: task.createdBy,
      },
      taskStatus: task.status,
    });

    return { success: true, message: "Task status updated successfully", task };
  }

  /**Delete a task */
  static async deleteTask(taskId: string, createdBy: string) {
    const task: MTask | null = await Task.findById(taskId);

    if (!task) throw new AppError("Task not found", 404);
    if (task.createdBy.toString() !== createdBy)
      throw new AppError("Unauthorized", 401);

    const deletedTask = await Task.findByIdAndDelete(taskId);
    await redisClient.del(`space:${task.spaceId}:tasks`);

    try {
      const io = getIO();

      io.to(task.spaceId.toString()).emit(SOCKET_EVENTS.TASK_DELETED, {
        message: "A task was deleted",
        taskId,
      });
    } catch (err) {
      logger.error("Socket emission error (TASK_DELETED):", err);
    }

    await createNotification({
      userId: new Types.ObjectId(task.assignedTo),
      type: "task_deleted",
      metadata: {
        taskId: new Types.ObjectId(task._id as Types.ObjectId),
        spaceId: new Types.ObjectId(task.spaceId),
        assignedBy: new Types.ObjectId(task.createdBy),
      },
      taskTitle: deletedTask?.title || "",
    });

    return { success: true, message: "Task deleted successfully" };
  }

  /**Returns members for assignedTo of frontend */
  static async getMembersForAssignedTo(spaceId: string) {
    const memberships = await Membership.find({ spaceId }).populate(
      "userId",
      "username avatar.url"
    );

    const members = memberships.map((m) => ({
      id: (m.userId as any)._id.toString(),
      username: (m.userId as any).username,
      avatar: (m.userId as any).avatar?.url || "",
    }));

    return { success: true, members };
  }

  /**Update a task (optional, can also notify) */
  static async updateTask() {}
}
