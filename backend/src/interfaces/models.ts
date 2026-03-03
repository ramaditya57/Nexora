import { Types } from "mongoose";

// User
export interface IUser {
  username: string;
  email: string;
  password: string;
  avatar: {
    url: string | null;
    fileId: string | null;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

// Space
export interface ISpace {
  name: string;
  description: string;
  tags: string[];
  joinCode: number;
  membersCount: number;
  visibility: "private" | "public";
  createdBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// Memberships
export interface IMembership {
  userId: Types.ObjectId;
  spaceId: Types.ObjectId;
  role: "owner" | "member";
  createdAt?: Date;
  updatedAt?: Date;
}

// Notes
export interface INote {
  spaceId: Types.ObjectId;
  authorId: Types.ObjectId;
  title: string;
  content: string;
  lastEditedBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// Tasks
export interface ITask {
  title: string;
  description: string;
  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  dueDate: Date;
  createdBy: Types.ObjectId;
  assignedTo: Types.ObjectId;
  spaceId: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// Message
export interface IMessage {
  spaceId: Types.ObjectId;
  senderId: Types.ObjectId;
  message: string;
  readBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// Notification
export interface INotification {
  userId: Types.ObjectId;
  type:
    | "membership_added"
    | "task_assigned"
    | "task_deleted"
    | "task_status_updated";
  metadata: {
    spaceId: Types.ObjectId;
    role?: "owner" | "member";
    taskId?: Types.ObjectId;
    assignedBy?: Types.ObjectId;
    joinUser?: {
      id: Types.ObjectId;
      username: string;
    };
  };
  isRead: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
