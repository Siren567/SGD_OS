import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  isAuthed: boolean;
  user: string | null;
  login: (code: string, profileName?: string) => boolean;
  setUser: (name: string | null) => void;
  logout: () => void;
}

const ACCESS_CODES = ['119831'];
export const NUMERIC_ACCESS_CODE = '119831';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthed: false,
      user: null,
      login: (code, profileName = 'Gal') => {
        const normalizedProfile = profileName.trim().toLowerCase();
        // Only Gal can authenticate right now. Shay remains visible for preview/demo only.
        if (normalizedProfile !== 'gal') return false;
        if (ACCESS_CODES.includes(code.trim().toLowerCase())) {
          set({ isAuthed: true, user: profileName });
          return true;
        }
        return false;
      },
      setUser: (name) => set({ user: name }),
      logout: () => set({ isAuthed: false, user: null }),
    }),
    { name: 'sgd-os-auth' }
  )
);
