"use client";

import { IUser } from "@/features/auth/types";
import type React from "react";
import { createContext } from "react";

export interface AuthContextState {
  isAuthenticated: boolean;
  user: IUser | null;
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const initialState: AuthContextState = {
  isAuthenticated: false,
  user: null,
  // --- Loader ---
  isLoading: false,
  setIsLoading: () => {},
};

export const AuthContext = createContext<AuthContextState>(initialState);
