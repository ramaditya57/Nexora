import { Document, Schema, model } from "mongoose";
import { INote } from "../interfaces/models";

export interface MNote extends INote, Document {}

const noteSchema = new Schema<MNote>(
  {
    spaceId: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    lastEditedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const Note = model<MNote>("Note", noteSchema);
