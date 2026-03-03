import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { socketService } from "@/lib/socket";
import { ITask } from "../types";
import { useAuth } from "@/contexts/auth/useAuth";

export const useTasksSocket = (spaceId: string) => {
  const queryClient = useQueryClient();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!spaceId) return;

    if (isLoading) return;
    if (!user) return;

    // Ensure we have a socket instance
    const socket = socketService.socket || socketService.connect();

    if (!socket) {
      console.log("No socket connection found");
      return;
    }

    // Join the specific task space
    socket.emit("join-task-space", spaceId);

    // Handlers for socket events
    const handleTaskCreated = ({ task }: { task: ITask }) => {
      queryClient.setQueryData<ITask[]>(["spaceTasks", spaceId], (old) =>
        old ? [task, ...old] : [task]
      );
    };

    const handleTaskUpdated = ({ task }: { task: ITask }) => {
      console.log("Task updated:", task);
      queryClient.setQueryData<ITask[]>(["spaceTasks", spaceId], (old) =>
        old ? old.map((t) => (t._id === task._id ? task : t)) : [task]
      );
    };

    const handleTaskDeleted = ({ taskId }: { taskId: string }) => {
      queryClient.setQueryData<ITask[]>(["spaceTasks", spaceId], (old) =>
        old ? old.filter((t) => t._id !== taskId) : []
      );
    };

    // Attach listeners
    socket.on("task:created", handleTaskCreated);
    socket.on("task:statusUpdated", handleTaskUpdated);
    socket.on("task:deleted", handleTaskDeleted);

    // Cleanup function to leave the task space and remove event listeners
    return () => {
      console.log("Cleaning up socket listeners");
      socket.emit("leave-task-space", spaceId);
      socket.off("task:created", handleTaskCreated);
      socket.off("task:statusUpdated", handleTaskUpdated);
      socket.off("task:deleted", handleTaskDeleted);
    };
  }, [spaceId, queryClient, user, isLoading]);
};
