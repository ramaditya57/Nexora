import { Document, model, Schema, Types } from "mongoose";

export interface MMembership extends Document {
  userId:
    | Types.ObjectId
    | { _id: Types.ObjectId; username: string; avatar?: string };
  spaceId: Types.ObjectId;
  role: "owner" | "member";
  createdAt?: Date;
  updatedAt?: Date;
}

const membershipSchema = new Schema<MMembership>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    spaceId: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    role: { type: String, enum: ["owner", "member"], default: "member" },
  },
  { timestamps: true }
);

export const Membership = model<MMembership>("Membership", membershipSchema);
