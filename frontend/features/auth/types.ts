export interface IUser {
  id: string;
  username: string;
  avatar: string;
}

// For login and fetching current user
export interface AuthResponse1 {
  success: boolean;
  user: IUser;
}

// For register and logout
export interface AuthResponse3 {
  success: boolean;
  message: string;
}

// Auth State
export interface AuthState {
  user: IUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  setUser: (user: IUser | null) => void;
  fetchUser: () => Promise<void>;
  logout: () => void;
  setIsAuthenticated: (value: boolean) => void;
  setIsLoading: (value: boolean) => void;
}
