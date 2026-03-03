export interface IUserMini {
  _id: string;
  username: string;
  avatar?: {
    url?: string;
  };
}

export interface ITask {
  _id: string;
  title: string;
  description: string;

  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";

  dueDate: string;

  assignedTo: IUserMini[];
  createdBy: IUserMini[];

  spaceId: string;

  createdAt?: string;
  updatedAt?: string;
}
