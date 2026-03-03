import mongoose from "mongoose";
import { redisClient } from "../config/redis";
import { Note } from "../models/Note";
import { AppError } from "../utils/errors";
import { getIO } from "../sockets/socket";
import { SOCKET_EVENTS } from "../utils/socketEvents";
import logger from "../utils/logger";
import { User } from "../models/User";

export class NotesService {
  /** Create a new note */
  static async createNote(
    title: string,
    content: string,
    authorId: string,
    spaceId: string
  ) {
    const note = new Note({
      title,
      content,
      authorId,
      spaceId,
      lastEditedBy: authorId,
    });

    await note.save();
    await redisClient.del(`spaceNotes:${spaceId}`);

    try {
      const io = getIO();

      // Populate author and lastEditedBy for consistent payload
      const author = await User.findById(authorId).select("username");

      const notePayload = {
        _id: note._id,
        title: note.title,
        content: note.content,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
        author: { username: author?.username || "Unknown" },
        lastEditedBy2: [{ username: author?.username || "Unknown" }],
      };

      io.to(spaceId.toString()).emit(SOCKET_EVENTS.NOTE_CREATED, {
        message: "A new note has been created",
        note: notePayload,
      });
    } catch (socketErr) {
      logger.error("Socket emission failed in createNote:", socketErr);
    }

    return { success: true, message: "Note created successfully" };
  }

  /** Get all notes for a space */
  static async getSpaceNotes(spaceId: string) {
    const cacheKey = `spaceNotes:${spaceId}`;

    const cachedNotes = await redisClient.get(cacheKey);
    if (cachedNotes) {
      return { success: true, notes: JSON.parse(cachedNotes) };
    }

    const notes = await Note.aggregate([
      { $match: { spaceId: new mongoose.Types.ObjectId(spaceId) } },
      {
        $lookup: {
          from: "users",
          localField: "authorId",
          foreignField: "_id",
          as: "author",
        },
      },
      { $unwind: "$author" },
      {
        $lookup: {
          from: "users",
          localField: "lastEditedBy",
          foreignField: "_id",
          as: "lastEditedBy2",
        },
      },
      { $unwind: "$lastEditedBy" },
      {
        $project: {
          _id: 1,
          title: 1,
          content: 1,
          "author.username": 1,
          "lastEditedBy2.username": 1,
          createdAt: 1,
          updatedAt: 1,
        },
      },
    ]);

    await redisClient.setEx(cacheKey, 1800, JSON.stringify(notes));
    return { success: true, notes };
  }

  /** Update a note (title/content only) */
  static async updateNote(
    noteId: string,
    title: string,
    content: string,
    lastEditedBy: string
  ) {
    const note = await Note.findById(noteId);
    if (!note) throw new AppError("Note not found", 404);

    note.title = title;
    note.content = content;
    note.lastEditedBy = new mongoose.Types.ObjectId(lastEditedBy);

    await note.save();
    await redisClient.del(`spaceNotes:${note.spaceId}`);

    try {
      const io = getIO();

      // Populate editor username for lastEditedBy2
      const editor = await User.findById(lastEditedBy).select("username");
      const author = await User.findById(note.authorId).select("username");

      const notePayload = {
        _id: note._id,
        title: note.title,
        content: note.content,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
        author: { username: author?.username || "Unknown" },
        lastEditedBy2: [{ username: editor?.username || "Unknown" }],
      };

      io.to(note.spaceId.toString()).emit(SOCKET_EVENTS.NOTE_UPDATED, {
        message: `${editor?.username || "Someone"} edited a note`,
        note: notePayload,
      });
    } catch (socketErr) {
      logger.error("Socket emission failed in updateNote:", socketErr);
    }

    return { success: true, message: "Note updated successfully" };
  }

  /** Delete a note */
  static async deleteNote(noteId: string) {
    const note = await Note.findByIdAndDelete(noteId);
    if (!note) throw new AppError("Note not found", 404);

    const io = getIO();
    io.to(note.spaceId.toString()).emit(SOCKET_EVENTS.NOTE_DELETED, {
      message: "A note was deleted",
      noteId,
    });

    await redisClient.del(`spaceNotes:${note.spaceId}`);

    return { success: true, message: "Note deleted successfully" };
  }
}
