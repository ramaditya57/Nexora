"use client";

import { ReactNode } from "react";
import { AuthContext, type AuthContextState } from "./AuthContext";
import { authService } from "@/features/auth/services/authService";
import { IUser } from "@/features/auth/types";
import Loader from "@/components/shared/Loader";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  // Fetch user using TanStack Query
  const {
    data: user,
    isLoading,
    error,
  } = useQuery<IUser | null, Error>({
    queryKey: ["me"],
    queryFn: async () => {
      const { data } = await authService.me();
      if (data.success) return data.user;
      return null;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retryOnMount: false,
    retry: false,
  });

  if (error) {
    let message = "Something went wrong";

    if (isAxiosError(error) && error.response?.data?.message) {
      message = error.response.data.message;
    } else if (error instanceof Error) {
      message = error.message;
    }

    toast.error(message);
  }

  const value: AuthContextState = {
    user: user ?? null,
    isAuthenticated: !!user,
    isLoading,
    setIsLoading: () => {},
  };

  // Show loader while fetching user
  if (isLoading) return <Loader />;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
