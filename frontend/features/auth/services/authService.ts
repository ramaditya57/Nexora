import api from "@/lib/axios";

export const authService = {
  // Register or Signup
  register: (
    data:
      | {
          username: string;
          email: string;
          password: string;
          avatar: File;
        }
      | FormData
  ) => api.post("/auth/register", data),

  // Login
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),

  // Logout
  logout: () => api.post("/auth/logout"),

  // Fetch current login user
  me: () => api.get("/auth"),
};
