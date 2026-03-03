"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface AddNoteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (data: { title: string; content: string }) => void;
}

export default function AddNote({
  open,
  onOpenChange,
  onCreate,
}: AddNoteProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const handleCreate = () => {
    if (!title.trim() || !content.trim()) return;

    // Trigger parent create handler
    onCreate({ title: title.trim(), content: content.trim() });

    // Reset local state
    setTitle("");
    setContent("");
    onOpenChange(false);
  };

  const handleCancel = () => {
    setTitle("");
    setContent("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-foreground dark:text-foreground-dark">
            Add New Note
          </DialogTitle>
        </DialogHeader>

        <div className="mt-2 space-y-4">
          <Input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark"
          />
          <Textarea
            placeholder="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="bg-background dark:bg-background-dark text-foreground dark:text-foreground-dark"
            rows={4}
          />
        </div>

        <DialogFooter className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleCreate}>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
