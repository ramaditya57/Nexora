import { Document, model, Schema } from "mongoose";
import { INotification } from "../interfaces/models";

export interface MNotification extends INotification, Document {}

const notificationSchema = new Schema<MNotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: [
        "membership_added",
        "task_assigned",
        "task_deleted",
        "task_status_updated",
      ],
      required: true,
    },
    metadata: {
      spaceId: { type: Schema.Types.ObjectId, ref: "Space", required: true },
      role: { type: String, enum: ["owner", "member"] },
      taskId: { type: Schema.Types.ObjectId, ref: "Task" },
      assignedBy: { type: Schema.Types.ObjectId, ref: "User" },
      joinUser: {
        id: { type: Schema.Types.ObjectId, ref: "User" }, // joining user ID
        username: { type: String }, // joining user username
      },
    },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Notification = model<MNotification>(
  "Notification",
  notificationSchema
);
