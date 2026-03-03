"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ITask } from "@/features/tasks/types";
import { useEffect, useState } from "react";
import { taskService } from "@/features/tasks/services/taskService";
import { AlertCircle, Loader2 } from "lucide-react";

/* ----------------------------- FORM STATE TYPE ----------------------------- */
export interface TaskFormState {
  title: string;
  description: string;
  assignedTo: string;
  priority: string;
  status: string;
  dueDate: string;
}

/* ----------------------------- DEFAULT FORM ----------------------------- */
export const defaultForm: TaskFormState = {
  title: "",
  description: "",
  assignedTo: "",
  priority: "medium",
  status: "todo",
  dueDate: "",
};

interface Props {
  open: boolean;
  isCreate: boolean;
  selectedTask: ITask | null;
  form: TaskFormState;
  setForm: (f: TaskFormState) => void;
  onClose: () => void;
  onCreate: () => void;
  spaceId: string;
}

interface Member {
  id: string;
  username: string;
}

interface ValidationErrors {
  title?: string;
  description?: string;
  assignedTo?: string;
  dueDate?: string;
}

/* ----------------------------- COMPONENT ----------------------------- */
export default function AddTaskModal({
  open,
  isCreate,
  selectedTask,
  form,
  setForm,
  onClose,
  onCreate,
  spaceId,
}: Props) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!spaceId) return;

    const fetchMembers = async () => {
      try {
        setLoadingMembers(true);
        const res = await taskService.getSpaceMembersForAssigned(spaceId);
        setMembers(res.data.members || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingMembers(false);
      }
    };

    fetchMembers();
  }, [spaceId]);

  useEffect(() => {
    if (open) {
      setErrors({});
      setIsSubmitting(false);
    }
  }, [open]);

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    if (!form.title.trim()) {
      newErrors.title = "Title is required";
    } else if (form.title.trim().length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    }

    if (!form.description.trim()) {
      newErrors.description = "Description is required";
    } else if (form.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    }

    if (!form.assignedTo) {
      newErrors.assignedTo = "Please assign to a member";
    }

    if (!form.dueDate) {
      newErrors.dueDate = "Due date is required";
    } else {
      const selectedDate = new Date(form.dueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        newErrors.dueDate = "Due date cannot be in the past";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onCreate();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        {isCreate ? (
          <>
            <DialogHeader>
              <DialogTitle>Create Task</DialogTitle>
              <DialogDescription>
                Fill in the details to create a new task
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">
                  Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="Enter task title"
                  value={form.title}
                  onChange={(e) => {
                    setForm({ ...form, title: e.target.value });
                    if (errors.title) setErrors({ ...errors, title: undefined });
                  }}
                  className={errors.title ? "border-destructive" : ""}
                />
                {errors.title && (
                  <div className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.title}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">
                  Description <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="description"
                  placeholder="Enter task description"
                  value={form.description}
                  onChange={(e) => {
                    setForm({ ...form, description: e.target.value });
                    if (errors.description) setErrors({ ...errors, description: undefined });
                  }}
                  className={errors.description ? "border-destructive" : ""}
                />
                {errors.description && (
                  <div className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.description}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="assignedTo">
                  Assigned To <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.assignedTo}
                  onValueChange={(value) => {
                    setForm({ ...form, assignedTo: value });
                    if (errors.assignedTo) setErrors({ ...errors, assignedTo: undefined });
                  }}
                  disabled={loadingMembers}
                >
                  <SelectTrigger className={errors.assignedTo ? "border-destructive" : ""}>
                    <SelectValue placeholder={loadingMembers ? "Loading members..." : "Select a member"} />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.username}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.assignedTo && (
                  <div className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.assignedTo}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">
                  Priority <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.priority}
                  onValueChange={(value) => {
                    setForm({ ...form, priority: value });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dueDate">
                  Due Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => {
                    setForm({ ...form, dueDate: e.target.value });
                    if (errors.dueDate) setErrors({ ...errors, dueDate: undefined });
                  }}
                  className={errors.dueDate ? "border-destructive" : ""}
                />
                {errors.dueDate && (
                  <div className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.dueDate}</span>
                  </div>
                )}
              </div>
              

             
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Task
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{selectedTask?.title}</DialogTitle>
              <DialogDescription>View task details</DialogDescription>
            </DialogHeader>

            {selectedTask && (
              <div className="space-y-4 py-4">
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Description</Label>
                  <p className="text-sm">{selectedTask.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-muted-foreground">Status</Label>
                    <p className="text-sm capitalize">{selectedTask.status}</p>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-muted-foreground">Priority</Label>
                    <p className="text-sm capitalize">{selectedTask.priority}</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-muted-foreground">Assigned To</Label>
                  <p className="text-sm">{selectedTask.assignedTo[0]?.username || "Unassigned"}</p>
                </div>

                <div className="space-y-1">
                  <Label className="text-muted-foreground">Due Date</Label>
                  <p className="text-sm">{new Date(selectedTask.dueDate).toLocaleDateString()}</p>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button onClick={onClose}>Close</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}