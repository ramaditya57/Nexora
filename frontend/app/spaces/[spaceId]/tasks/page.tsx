"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppSelector } from "@/store/hooks";

import { taskService } from "@/features/tasks/services/taskService";
import EmptyTasks from "@/features/tasks/components/EmptyTasks";
import UserTasks from "@/features/tasks/components/UserTasks";
import AddTaskModal, {
  TaskFormState,
  defaultForm,
} from "@/features/tasks/components/AddTask";
import { ITask } from "@/features/tasks/types";
import { useTasksSocket } from "@/features/tasks/hooks/useTasksSocket";

type TaskStatus = "todo" | "in-progress" | "done";

export default function TaskPage() {
  const selectedSpace = useAppSelector((s) => s.spaces.selectedSpace);
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreateMode, setIsCreateMode] = useState(true);
  const [selectedTask, setSelectedTask] = useState<ITask | null>(null);
  const [form, setForm] = useState<TaskFormState>(defaultForm);

  /* ------------------------------ Fetch Tasks ------------------------------ */
  const {
    data: tasks,
    isLoading,
    isError,
    refetch,
  } = useQuery<ITask[]>({
    queryKey: ["spaceTasks", selectedSpace],
    queryFn: async () => {
      if (!selectedSpace) return [];
      const res = await taskService.getSpaceTasks(selectedSpace);
      return res.data.tasks;
    },
    enabled: !!selectedSpace, // Only fetch if spaceId is available
  });

  useTasksSocket(selectedSpace as string);

  /* ------------------------------ Create Task ------------------------------ */
  const createTask = async () => {
    try {
      await taskService.createTask(selectedSpace!, form);
      await queryClient.invalidateQueries({
        queryKey: ["spaceTasks", selectedSpace],
      });
      closeModal();
    } catch (err) {
      console.error(err);
    }
  };

  /* ------------------------------ Change Status ------------------------------ */
  const changeTaskStatus = async (taskId: string, status: TaskStatus) => {
    try {
      await taskService.changeTaskStatus(taskId, { status });
      await queryClient.invalidateQueries({
        queryKey: ["spaceTasks", selectedSpace],
      });
    } catch (err) {
      console.error(err);
    }
  };

  /* ------------------------------ Delete Task ------------------------------ */
  const deleteTask = async (taskId: string) => {
    try {
      await taskService.deleteTask(taskId);
      await queryClient.invalidateQueries({
        queryKey: ["spaceTasks", selectedSpace],
      });
    } catch (err) {
      console.error(err);
    }
  };

  /* ------------------------------ Modal Helpers ------------------------------ */
  const openCreateModal = () => {
    setIsCreateMode(true);
    setSelectedTask(null);
    setForm(defaultForm);
    setIsModalOpen(true);
  };

  const openViewModal = (task: ITask) => {
    setIsCreateMode(false);
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="h-full bg-background">
      {/* -------------------------------- PAGE CONTENT -------------------------------- */}
      {(() => {
        if (!selectedSpace) {
          return <div>NO space is selected</div>;
        }

        if (isLoading) {
          return (
            <div className="flex justify-center items-center min-h-screen">
              Loading tasks...
            </div>
          );
        }

        if (isError || !tasks) {
          return (
            <div className="flex justify-center items-center min-h-screen">
              <div>Error loading tasks, please try again.</div>
              <button onClick={() => refetch()}>Retry</button>
            </div>
          );
        }

        if (tasks.length === 0) {
          return (
            <EmptyTasks message="No Tasks Found" onAdd={openCreateModal} />
          );
        }

        return (
          <UserTasks
            tasks={tasks}
            onView={openViewModal}
            onAdd={openCreateModal}
            onDelete={deleteTask}
            onStatusChange={changeTaskStatus}
          />
        );
      })()}

      {/* -------------------------------- ALWAYS RENDER MODAL -------------------------------- */}
      <AddTaskModal
        open={isModalOpen}
        isCreate={isCreateMode}
        selectedTask={selectedTask}
        spaceId={selectedSpace!}
        form={form}
        setForm={setForm}
        onClose={closeModal}
        onCreate={createTask}
      />
    </div>
  );
}
