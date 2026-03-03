import api from "@/lib/axios";

export const spaceService = {
  /** Create a new space */
  createSpace: (data: {
    name: string;
    description: string;
    tags: string[];
    visibility: "private" | "public";
  }) => api.post("/spaces", data),

  /** Get all spaces that the logged-in user belongs to */
  getUserSpaces: () => api.get("/spaces/my-spaces"),

  /** Get a space by ID */
  getSpaceById: (spaceId: string) => api.get(`/spaces/${spaceId}`),

  /** Join a space using a join code */
  joinSpace: (joinCode: number) => api.post("/spaces/join", { joinCode }),

  /** Leave a space */
  leaveSpace: (spaceId: string) => api.post(`/spaces/${spaceId}/leave`),

  /** Delete a space (only owner can delete) */
  deleteSpace: (spaceId: string) => api.delete(`/spaces/${spaceId}`),
};
