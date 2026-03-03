import { Request, Response, NextFunction } from "express";
import { SpaceService } from "../services/space.service";
import { AppError } from "../utils/errors";
import { spaceCreateValidation } from "../validations/global.validations";

export class SpaceController {
  static async createSpace(req: Request, res: Response, next: NextFunction) {
    try {
      const parsedBody = spaceCreateValidation.parse(req.body);
      const { name, description, tags, visibility } = parsedBody;
      const userId = req.session.userId!; // already guaranteed by isAuthenticated

      const result = await SpaceService.createSpace(
        name,
        description,
        tags,
        visibility,
        userId
      );

      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getUserSpaces(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.session.userId!;
      const spaces = await SpaceService.getUserSpaces(userId);

      res.status(200).json({ success: true, spaces });
    } catch (err) {
      next(err);
    }
  }

  static async getSpaceById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params as { id: string };
      if (!id) throw new AppError("ID is required", 400);
      const userId = req.session.userId!;

      const space = await SpaceService.getSpaceById(id, userId);
      res.status(200).json({ success: true, space });
    } catch (err) {
      next(err);
    }
  }

  static async joinSpace(req: Request, res: Response, next: NextFunction) {
    try {
      const { joinCode } = req.body;
      const userId = req.session.userId!;

      if (!joinCode) throw new AppError("Join code is required", 400);

      const result = await SpaceService.joinSpace(userId, joinCode);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  static async leaveSpace(req: Request, res: Response, next: NextFunction) {
    try {
      const { id: spaceId } = req.params as { id: string };
      const userId = req.session.userId!;

      if (!spaceId) throw new AppError("Space ID is required", 400);

      const result = await SpaceService.leaveSpace(userId, spaceId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  static async deleteSpace(req: Request, res: Response, next: NextFunction) {
    try {
      const { id: spaceId } = req.params as { id: string };
      const userId = req.session.userId!;

      if (!spaceId) throw new AppError("Space ID is required", 400);

      const result = await SpaceService.deleteSpace(spaceId, userId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }
}
