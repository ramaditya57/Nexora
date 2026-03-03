"use client";

import { Button } from "@/components/ui/button";
import { FileText, Plus } from "lucide-react";

interface Props {
  message: string;
  onAdd: () => void;
}

export default function EmptyTasks({ message, onAdd }: Props) {
  return (
    <div className="flex h-[calc(100vh-200px)] w-full items-center justify-center">
      <div className="flex flex-col items-center justify-center gap-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <FileText className="h-10 w-10 text-muted-foreground" />
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold">{message}</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Get started by creating your first task to organize and track your
            work
          </p>
        </div>

        <Button onClick={onAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Task
        </Button>
      </div>
    </div>
  );
}
