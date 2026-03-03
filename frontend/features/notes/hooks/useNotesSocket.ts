import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { socketService } from "@/lib/socket";
import { Note as INote } from "../types";
import { useAuth } from "@/contexts/auth/useAuth";

export const useNotesSocket = (spaceId: string) => {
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

    // Join the specific note space
    socket.emit("join-note-space", spaceId);

    // Handlers for socket events
    const handleNoteCreated = ({ note }: { note: INote }) => {
      console.log("Note created:", note);
      queryClient.setQueryData<INote[]>(["spaceNotes", spaceId], (old) =>
        old ? [note, ...old] : [note]
      );
    };

    const handleNoteUpdated = ({ note }: { note: INote }) => {
      console.log("Note updated:", note);
      queryClient.setQueryData<INote[]>(["spaceNotes", spaceId], (old) =>
        old ? old.map((n) => (n._id === note._id ? note : n)) : [note]
      );
    };

    const handleNoteDeleted = ({ noteId }: { noteId: string }) => {
      queryClient.setQueryData<INote[]>(["spaceNotes", spaceId], (old) =>
        old ? old.filter((n) => n._id !== noteId) : []
      );
    };

    // Attach listeners
    socket.on("note:created", handleNoteCreated);
    socket.on("note:updated", handleNoteUpdated);
    socket.on("note:deleted", handleNoteDeleted);

    // Cleanup function to leave the note space and remove event listeners
    return () => {
      console.log("Cleaning up socket listeners");
      socket.emit("leave-note-space", spaceId);
      socket.off("note:created", handleNoteCreated);
      socket.off("note:updated", handleNoteUpdated);
      socket.off("note:deleted", handleNoteDeleted);
    };
  }, [spaceId, queryClient]);
};
