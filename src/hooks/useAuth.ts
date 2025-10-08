import { create } from "zustand";
import { type User } from "firebase/auth";
import { authService } from "@/services/auth.service";

interface BackendUser {
  id: string;
  name: string | null;
  email: string;
  phoneNumber: string;
  role: "ADMIN" | "USER";
  farms: Array<{
    id: string;
    name: string;
  }>;
}

interface AuthState {
  user: User | null;
  backendUser: BackendUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setBackendUser: (backendUser: BackendUser | null) => void;
  setLoading: (loading: boolean) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    phoneNumber: string
  ) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  backendUser: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
      isLoading: false,
    }),

  setBackendUser: (backendUser) => set({ backendUser }),

  setLoading: (loading) => set({ isLoading: loading }),

  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const { user } = await authService.login(email, password);
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (
    email: string,
    password: string,
    name: string,
    phoneNumber: string
  ) => {
    set({ isLoading: true });
    try {
      await authService.register(email, password, name, phoneNumber);
      set({ isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await authService.signOut();
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
}));
