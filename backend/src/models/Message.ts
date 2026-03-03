import { Document, model, Schema } from "mongoose";
import { IMessage } from "../interfaces/models";

export interface MMessage extends IMessage, Document {}

const messageSchema = new Schema<MMessage>(
  {
    spaceId: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true },
    readBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export const Message = model<MMessage>("Message", messageSchema);
