import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface LocalUser {
  id: string;
  name: string;
  image?: string;
  lastActive?: number;
  lastProject?: string;
}

interface UsersState {
  users: LocalUser[];
  activeId: string | null;
  setActive: (id: string) => void;
  addUser: (name: string) => LocalUser;
  removeUser: (id: string) => void;
  setImage: (id: string, image?: string) => void;
  touch: (id: string, lastProject?: string) => void;
  ensureDefaults: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 9);

const seed = (): LocalUser[] => [
  { id: uid(), name: 'Gal',  lastActive: Date.now() - 2 * 60 * 60 * 1000, lastProject: 'Pizza Builder' },
  { id: uid(), name: 'Shay', lastActive: Date.now() - 26 * 60 * 60 * 1000, lastProject: 'Beauty Landing' },
];

function ensureDefaultUsers(users: LocalUser[]): LocalUser[] {
  const list = [...users];
  const hasGal = list.some((u) => u.name.trim().toLowerCase() === 'gal');
  const hasShay = list.some((u) => u.name.trim().toLowerCase() === 'shay');
  if (!hasGal) {
    list.push({
      id: uid(),
      name: 'Gal',
      lastActive: Date.now() - 2 * 60 * 60 * 1000,
      lastProject: 'Pizza Builder',
    });
  }
  if (!hasShay) {
    list.push({
      id: uid(),
      name: 'Shay',
      lastActive: Date.now() - 26 * 60 * 60 * 1000,
      lastProject: 'Beauty Landing',
    });
  }
  return list;
}

export const useUsersStore = create<UsersState>()(
  persist(
    (set, get) => {
      const initial = seed();
      return {
        users: initial,
        activeId: initial[0].id,
        setActive: (id) => set({ activeId: id }),
        addUser: (name) => {
          const u: LocalUser = { id: uid(), name: name.trim(), lastActive: Date.now() };
          set((s) => ({ users: [...s.users, u], activeId: u.id }));
          return u;
        },
        removeUser: (id) =>
          set((s) => {
            const users = s.users.filter((u) => u.id !== id);
            const activeId = s.activeId === id ? users[0]?.id ?? null : s.activeId;
            return { users, activeId };
          }),
        setImage: (id, image) =>
          set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, image } : u)) })),
        touch: (id, lastProject) =>
          set((s) => ({
            users: s.users.map((u) =>
              u.id === id ? { ...u, lastActive: Date.now(), lastProject: lastProject ?? u.lastProject } : u
            ),
          })),
        ensureDefaults: () =>
          set((s) => {
            const users = ensureDefaultUsers(s.users);
            const activeId = users.some((u) => u.id === s.activeId) ? s.activeId : users[0]?.id ?? null;
            return { users, activeId };
          }),
      };
    },
    {
      name: 'sgd-os-users',
      // Avoid a paint with empty `users` (LoginPage returns null → blank window) while
      // persist finishes async hydration; shallow merge alone can briefly yield users: [].
      merge: (persistedState, currentState) => {
        const p = (persistedState ?? {}) as Partial<UsersState>;
        const merged = { ...currentState, ...p };
        const users = ensureDefaultUsers(Array.isArray(merged.users) ? merged.users : []);
        const activeId =
          merged.activeId && users.some((u) => u.id === merged.activeId)
            ? merged.activeId
            : users[0]?.id ?? null;
        return { ...merged, users, activeId };
      },
      onRehydrateStorage: () => (state) => {
        state?.ensureDefaults();
      },
    }
  )
);

export function relativeTime(ts?: number): string {
  if (!ts) return 'Never';
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'Yesterday';
  if (d < 7) return `${d}d ago`;
  return new Date(ts).toLocaleDateString();
}
