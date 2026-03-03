import api from "@/lib/axios";

export const noteService = {
  // Get all notes inside a space
  getSpaceNotes: (spaceId: string) => api.get(`/notes/space/${spaceId}`),

  // Create a new note in a space
  createNote: (
    spaceId: string,
    data: {
      title: string;
      content: string;
    }
  ) => api.post(`/notes/${spaceId}`, data),

  // Update title/content of a note
  updateNote: (
    noteId: string,
    data: {
      title?: string;
      content?: string;
      lastEditedBy: string;
    }
  ) => api.put(`/notes/${noteId}`, data),

  // Delete a note
  deleteNote: (noteId: string) => api.delete(`/notes/${noteId}`),
};
