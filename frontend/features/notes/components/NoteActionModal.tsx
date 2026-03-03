import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AlertCircle, Edit, Trash2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Note } from "../types";

interface NoteActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "edit" | "delete";
  note: Note | null;
  onEdit?: (noteId: string, title: string, content: string) => void;
  onDelete?: (noteId: string) => void;
}

export default function NoteActionModal({
  isOpen,
  onClose,
  mode,
  note,
  onEdit,
  onDelete,
}: NoteActionModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // Store the original values
  const [oldTitle, setOldTitle] = useState("");
  const [oldContent, setOldContent] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  // When modal opens or note changes
  useEffect(() => {
    if (note && mode === "edit") {
      setTitle(note.title);
      setContent(note.content);

      setOldTitle(note.title);
      setOldContent(note.content);
    }
  }, [note, mode]);

  // Check if user made any changes
  const isUnchanged =
    title.trim() === oldTitle.trim() && content.trim() === oldContent.trim();

  const handleSubmit = () => {
    if (!note) return;

    setIsLoading(true);

    if (mode === "edit") {
      if (isUnchanged) {
        setIsLoading(false);
        return; // ❌ Prevent edit request
      }
      onEdit?.(note._id, title, content);
    } else {
      onDelete?.(note._id);
    }

    setTimeout(() => {
      setIsLoading(false);
      onClose();
    }, 500);
  };

  const handleClose = () => {
    setTitle("");
    setContent("");
    onClose();
  };

  if (!note) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-6 text-xl">
            {mode === "edit" ? (
              <>
                <Edit className="h-5 w-5 text-primary" />
                Edit Note
              </>
            ) : (
              <>
                <Trash2 className="h-5 w-5 text-destructive" />
                Delete Note
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {mode === "edit"
              ? "Make changes to your note below. Click save when you're done."
              : "This action cannot be undone. This will permanently delete your note."}
          </DialogDescription>
        </DialogHeader>

        {mode === "edit" ? (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium">
                Title
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter note title..."
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content" className="text-sm font-medium">
                Content
              </Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Enter note content..."
                className="min-h-[200px] resize-none"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Created by: {note.author.username}</span>
              <span>•</span>
              <span>
                Last updated: {new Date(note.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        ) : (
          <div className="py-4">
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Warning: This action is irreversible!
              </AlertDescription>
            </Alert>

            <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
              <h4 className="font-semibold text-sm">{note.title}</h4>
              <p className="text-sm text-muted-foreground line-clamp-3">
                {note.content}
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t">
                <span>By: {note.author.username}</span>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={
              isLoading ||
              (mode === "edit" &&
                (!title.trim() || !content.trim() || isUnchanged))
            }
            variant={mode === "delete" ? "destructive" : "default"}
            className={mode === "edit" ? "bg-primary" : ""}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                {mode === "edit" ? "Saving..." : "Deleting..."}
              </span>
            ) : mode === "edit" ? (
              "Save Changes"
            ) : (
              "Delete Note"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
