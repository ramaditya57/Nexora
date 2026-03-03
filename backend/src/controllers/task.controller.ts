import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";
import { TaskService } from "../services/task.service";
import { taskValidation } from "../validations/global.validations";

export class TaskController {
  /**Create a new task */
  static async createTask(req: Request, res: Response, next: NextFunction) {
    try {
      const parsedBody = taskValidation.parse(req.body);
      const { title, description, assignedTo, status, priority, dueDate } =
        parsedBody;

      const { spaceId } = req.params as { spaceId: string };
      const assignedBy = req.session.userId!;

      if (!spaceId) throw new AppError("Space ID is required", 400);
      if (!title || !assignedTo)
        throw new AppError("Title and assignedTo are required", 400);

      const result = await TaskService.createTask(
        title,
        description,
        spaceId,
        assignedTo,
        assignedBy,
        status,
        priority,
        new Date(dueDate)
      );

      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  /**Get all tasks for a space */
  static async getSpaceTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const { spaceId } = req.params as { spaceId: string };
      if (!spaceId) throw new AppError("Space ID is required", 400);

      const result = await TaskService.getSpaceTasks(spaceId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  /**Change task status (by assigned user) */
  static async changeTaskStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { taskId } = req.params as { taskId: string };
      const { status } = req.body;
      const assignedTo = req.session.userId!;

      if (!taskId) throw new AppError("Task ID is required", 400);
      if (!status) throw new AppError("Status is required", 400);

      const result = await TaskService.changeTaskStatus(
        taskId,
        status,
        assignedTo
      );

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  /**Update a task (by creator) */
  static async updateTask() {}

  /**Get space members for assignedTo */
  static async getMembersForAssignedTo(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { spaceId } = req.params as { spaceId: string };
      if (!spaceId) throw new AppError("Space ID is required", 400);

      const result = await TaskService.getMembersForAssignedTo(spaceId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  /**Delete a task */
  static async deleteTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { taskId } = req.params as { taskId: string };
      const createdBy = req.session.userId!;

      if (!taskId) throw new AppError("Task ID is required", 400);

      const result = await TaskService.deleteTask(taskId, createdBy);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
