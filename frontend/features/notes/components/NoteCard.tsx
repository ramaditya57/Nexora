"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, MoreVertical, Clock, User, History } from "lucide-react";
import { Note } from "../types";
import { useState } from "react";
import NoteActionModal from "./NoteActionModal";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import api from "@/lib/axios";
import { useQueryClient } from "@tanstack/react-query";

interface NoteCardProps {
  note: Note;
}

export default function NoteCard({ note }: NoteCardProps) {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"edit" | "delete">("edit");
  const handleEdit = () => {
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleDelete = () => {
    setModalMode("delete");
    setIsModalOpen(true);
  };

  const handleEditSubmit = async (
    noteId: string,
    title: string,
    content: string
  ) => {
    try {
      const { data } = await api.put(`/notes/${noteId}`, {
        title,
        content,
      });
      if (data.success) {
        await queryClient.invalidateQueries({ queryKey: ["spaceNotes"] });
        toast.success(data.message);
        setIsModalOpen(false);
      }
    } catch (error: unknown) {
      let message = "Something went wrong";
      if (isAxiosError(error) && error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error instanceof Error) {
        message = error.message;
      }
      setIsModalOpen(false);
      toast.error(message);
    }
  };

  const handleDeleteSubmit = async (noteId: string) => {
    try {
      const { data } = await api.delete(`/notes/${noteId}`);
      if (data.success) {
        await queryClient.invalidateQueries({ queryKey: ["spaceNotes"] });
        toast.success(data.message);
        setIsModalOpen(false);
      }
    } catch (error: unknown) {
      let message = "Something went wrong";
      if (isAxiosError(error) && error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error instanceof Error) {
        message = error.message;
      }
      setIsModalOpen(false);
      toast.error(message);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) {
      return "Today";
    } else if (diffInDays === 1) {
      return "Yesterday";
    } else if (diffInDays < 7) {
      return `${diffInDays} days ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
  };

  const isRecentlyEdited = () => {
    const diffInMs = new Date().getTime() - new Date(note.updatedAt).getTime();
    const diffInHours = diffInMs / (1000 * 60 * 60);
    return diffInHours < 24;
  };

  return (
    <>
      <Card className="group h-full relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1 border-border/50">
        {/* Gradient accent on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <CardHeader className="pb-3 relative">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-xl font-semibold line-clamp-2 mb-1 group-hover:text-primary transition-colors">
                {note.title}
              </CardTitle>
              {isRecentlyEdited() && (
                <Badge variant="secondary" className="text-xs font-normal">
                  Recently edited
                </Badge>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 transition-all duration-200 hover:bg-accent"
                >
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem
                  onClick={handleEdit}
                  className="cursor-pointer"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit note
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleDelete}
                  className="text-destructive focus:text-destructive cursor-pointer"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>

        <CardContent className="pb-4 relative">
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
            {note.content}
          </p>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 pt-4 border-t border-border/50 relative">
          <div className="flex items-center justify-between w-full text-xs">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <User className="h-3.5 w-3.5" />
              <span className="font-medium">{note.author.username}</span>
            </div>

            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              <span>{formatDate(note.updatedAt)}</span>
            </div>
          </div>

          {note.lastEditedBy2 && note.lastEditedBy2.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground/80 w-full">
              <History className="h-3.5 w-3.5" />
              <span>
                Last edited by{" "}
                {note.lastEditedBy2[note.lastEditedBy2.length - 1].username}
              </span>
            </div>
          )}
        </CardFooter>
      </Card>

      <NoteActionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        note={note}
        onEdit={handleEditSubmit}
        onDelete={handleDeleteSubmit}
      />
    </>
  );
}
