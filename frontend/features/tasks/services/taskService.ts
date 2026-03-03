import api from "@/lib/axios";

export const taskService = {
  /** Get all tasks inside a space */
  getSpaceTasks: (spaceId: string) => api.get(`/tasks/space/${spaceId}`),

  /** Create a new task */
  createTask: (
    spaceId: string,
    data: {
      title: string;
      description: string;
      assignedTo: string;
      status: string;
      priority: string;
      dueDate: string;
    }
  ) => api.post(`/tasks/${spaceId}`, data),

  /** Update task */
  updateTask: (
    taskId: string,
    data: {
      title?: string;
      description?: string;
      status?: string;
      priority?: string;
      dueDate?: string;
      assignedTo?: string;
    }
  ) => api.put(`/tasks/${taskId}`, data),

  /** Change task status (assigned user only) */
  changeTaskStatus: (
    taskId: string,
    data: {
      status: "todo" | "in-progress" | "done";
    }
  ) => api.put(`/tasks/${taskId}/status`, data),

  /** Delete a task */
  deleteTask: (taskId: string) => api.delete(`/tasks/${taskId}`),

  /** Get space members for assignedTo dropdown */
  getSpaceMembersForAssigned: (spaceId: string) =>
    api.get(`/tasks/members/${spaceId}`),
};
