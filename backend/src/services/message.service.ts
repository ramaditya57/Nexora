import { Message } from "../models/Message";
import { AppError } from "../utils/errors";

export class MessageService {
  /**
   * Fetch messages from a space
   */
  static async getMessages(spaceId: string, limit: number, skip: number) {
    if (!spaceId) throw new AppError("Space ID is required", 400);

    const messages = await Message.find({ spaceId })
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .populate("senderId", "username");

    return {
      success: true,
      messages: messages.map((msg) => ({
        id: msg._id,
        spaceId: msg.spaceId,
        senderId: (msg.senderId as any)._id,
        senderUsername: (msg.senderId as any).username,
        message: msg.message,
        createdAt: msg.createdAt,
      })),
    };
  }
}
