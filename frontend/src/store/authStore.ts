import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Company {
    id: string;
    name: string;
    logo_url?: string;
    industry?: string;
    website?: string;
}

interface User {
    id: string;
    email: string;
    full_name: string;
    company_id: string;
    role_id: string;
    company?: Company;
    role?: {
        name: string;
        permissions: { name: string }[];
    };
}

interface AuthState {
    token: string | null;
    user: User | null;
    currentWorkspaceId: string | null;
    isAuthenticated: boolean;
    login: (token: string, user: User) => void;
    logout: () => void;
    setCurrentWorkspace: (workspaceId: string) => void;
    setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            token: null,
            user: null,
            currentWorkspaceId: null,
            isAuthenticated: false,
            login: (token, user) => set({ token, user, isAuthenticated: true }),
            logout: () => set({ token: null, user: null, currentWorkspaceId: null, isAuthenticated: false }),
            setCurrentWorkspace: (workspaceId) => set({ currentWorkspaceId: workspaceId }),
            setUser: (user) => set({ user }),
        }),
        {
            name: 'auth-storage',
        }
    )
);
