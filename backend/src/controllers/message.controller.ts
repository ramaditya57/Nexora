import { Request, Response, NextFunction } from "express";
import { MessageService } from "../services/message.service";
import { AppError } from "../utils/errors";

export class MessageController {
  static async getMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const { spaceId } = req.params as { spaceId: string };
      const limit = parseInt(req.query.limit as string) || 200; // default
      const skip = parseInt(req.query.skip as string) || 0;

      if (!spaceId) throw new AppError("Space ID is required", 400);

      const result = await MessageService.getMessages(spaceId, limit, skip);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }
}
