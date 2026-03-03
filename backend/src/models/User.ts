import { Document, model, Schema, Types } from "mongoose";
import { IUser } from "../interfaces/models";

export interface MUser extends IUser, Document {
  _id: Types.ObjectId;
}

const userSchema = new Schema<MUser>(
  {
    username: { type: String, required: true, lowercase: true, unique: true },
    password: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, unique: true },
    avatar: {
      url: { type: String, default: null },
      fileId: { type: String, default: null },
    },
  },
  { timestamps: true }
);

export const User = model<MUser>("User", userSchema);
