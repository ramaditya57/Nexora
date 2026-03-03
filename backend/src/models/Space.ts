import { Document, model, Schema, Types } from "mongoose";
import { ISpace } from "../interfaces/models";

export interface MSpace extends ISpace, Document {
  _id: Types.ObjectId;
}

const spaceSchema = new Schema<MSpace>(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    tags: { type: [String], required: true, lowercase: true },
    joinCode: { type: Number, required: true, unique: true },
    membersCount: { type: Number, required: true },
    visibility: {
      type: String,
      enum: ["private", "public"],
      default: "private",
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export const Space = model<MSpace>("Space", spaceSchema);
