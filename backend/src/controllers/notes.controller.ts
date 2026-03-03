import { Request, Response, NextFunction } from "express";
import { noteValidation } from "../validations/global.validations";
import { AppError } from "../utils/errors";
import { NotesService } from "../services/notes.service";

export class NotesController {
  /** Create a note */
  static async createNote(req: Request, res: Response, next: NextFunction) {
    try {
      const parsedBody = noteValidation.parse(req.body);
      const { title, content } = parsedBody;

      const authorId = req.session.userId!;
      const { spaceId } = req.params as { spaceId: string };

      if (!spaceId) throw new AppError("Space ID is required", 400);

      const result = await NotesService.createNote(
        title,
        content,
        authorId,
        spaceId,
      );

      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  /** Get all notes for a space */
  static async getSpaceNotes(req: Request, res: Response, next: NextFunction) {
    try {
      const { spaceId } = req.params as { spaceId: string };

      if (!spaceId) throw new AppError("Space ID is required", 400);

      const result = await NotesService.getSpaceNotes(spaceId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  /** Update title/content only */
  static async updateNote(req: Request, res: Response, next: NextFunction) {
    try {
      const { noteId } = req.params as { noteId: string };

      if (!noteId) throw new AppError("Note ID is required", 400);

      const parsedBody = noteValidation.parse(req.body);
      const { title, content } = parsedBody;

      const lastEditedBy = req.session.userId!;
      const result = await NotesService.updateNote(
        noteId,
        title,
        content,
        lastEditedBy
      );

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  /** Delete a note */
  static async deleteNote(req: Request, res: Response, next: NextFunction) {
    try {
      const { noteId } = req.params as { noteId: string };

      if (!noteId) throw new AppError("Note ID is required", 400);

      const result = await NotesService.deleteNote(noteId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
