"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { Plus, Search, LayoutGrid, List } from "lucide-react";

import { RootState } from "@/store/store";
import { noteService } from "@/features/notes/services/notesService";

import EmptyNotes from "@/features/notes/components/EmptyNotes";
import NoteCard from "@/features/notes/components/NoteCard";
import Loader from "@/components/shared/Loader";
import AddNote from "@/features/notes/components/AddNote";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Note as INote } from "@/features/notes/types";
import { useNotesSocket } from "@/features/notes/hooks/useNotesSocket";

export default function NotesPage() {
  const spaceId = useSelector((state: RootState) => state.spaces.selectedSpace);
  const queryClient = useQueryClient();
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading, isError, refetch } = useQuery<INote[]>({
    queryKey: ["spaceNotes", spaceId],
    queryFn: async () => {
      if (!spaceId) return [];
      const res = await noteService.getSpaceNotes(spaceId);
      return res.data.notes;
    },
    enabled: !!spaceId,
  });

  useNotesSocket(spaceId as string);

  const handleAddNote = async (data: { title: string; content: string }) => {
    if (!spaceId) return;
    try {
      await noteService.createNote(spaceId, data);
      await queryClient.invalidateQueries({
        queryKey: ["spaceNotes", spaceId],
      });
    } catch (err) {
      console.error("Failed to create note", err);
    }
  };

  const filteredNotes =
    data?.filter(
      (note) =>
        note.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content?.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

  if (!spaceId) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center mx-auto">
            <LayoutGrid className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-lg">No space selected</p>
        </div>
      </div>
    );
  }

  if (isLoading) return <Loader />;

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh]">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">
            Something went wrong while loading notes.
          </p>
          <Button onClick={() => refetch()}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {!data || data.length === 0 ? (
        <EmptyNotes onCreate={() => setShowAddModal(true)} />
      ) : (
        <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8 max-w-7xl space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Notes
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                {filteredNotes.length}{" "}
                {filteredNotes.length === 1 ? "note" : "notes"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* View Toggle */}
              <div className="flex items-center border rounded-lg p-1">
                <Button
                  variant={viewMode === "grid" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="h-8 px-3"
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="h-8 px-3"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>

              {/* Add Button */}
              <Button onClick={() => setShowAddModal(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Add Note</span>
              </Button>
            </div>
          </div>

          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Notes Grid/List */}
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredNotes.map((note) => (
                <div
                  key={note._id}
                  className="group animate-in fade-in-0 slide-in-from-bottom-4 duration-300"
                >
                  <div className="h-full rounded-lg border bg-card hover:bg-accent/50 transition-colors p-4">
                    <NoteCard note={note} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotes.map((note) => (
                <div
                  key={note._id}
                  className="group animate-in fade-in-0 slide-in-from-bottom-4 duration-300"
                >
                  <div className="rounded-lg border bg-card hover:bg-accent/50 transition-colors p-4">
                    <NoteCard note={note} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty Search State */}
          {filteredNotes.length === 0 && searchQuery && (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">
                No notes found matching {"{searchQuery}"}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Add Note Modal */}
      <AddNote
        open={showAddModal}
        onOpenChange={setShowAddModal}
        onCreate={handleAddNote}
      />
    </div>
  );
}
