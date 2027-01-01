import { create } from 'zustand';

import {
  DEFAULT_ADMIN_USER,
  DEFAULT_CASHIER_USER,
  MOCK_USERS,
} from '@/mocks';
import type { CreateUserRequest, User, UserRole } from '@/types';

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  staff: User[];

  loginAsRole: (role: UserRole) => void;
  loginWithEmail: (email: string) => ActionResult<User>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  addStaff: (input: CreateUserRequest) => ActionResult<User>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  staff: MOCK_USERS,

  loginAsRole: (role) => {
    const target =
      role === 'ADMIN' ? DEFAULT_ADMIN_USER : DEFAULT_CASHIER_USER;
    set({ user: target, isAuthenticated: true });
  },

  loginWithEmail: (email) => {
    const normalized = email.trim().toLowerCase();
    const matched = get().staff.find(
      (member) =>
        member.email.toLowerCase() === normalized && member.isActive !== false,
    );
    if (!matched) {
      return { ok: false, error: 'Email or password is incorrect' };
    }
    set({ user: matched, isAuthenticated: true });
    return { ok: true, data: matched };
  },

  logout: () => {
    set({ user: null, isAuthenticated: false });
  },

  switchRole: (role) => {
    const target =
      get().staff.find((member) => member.role === role) ??
      (role === 'ADMIN' ? DEFAULT_ADMIN_USER : DEFAULT_CASHIER_USER);
    set({ user: target, isAuthenticated: true });
  },

  addStaff: (input) => {
    const normalizedEmail = input.email.trim().toLowerCase();
    const exists = get().staff.some(
      (member) => member.email.toLowerCase() === normalizedEmail,
    );
    if (exists) {
      return { ok: false, error: 'A user with this email already exists' };
    }
    if (input.password.length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters' };
    }

    const nextId =
      get().staff.reduce((max, item) => Math.max(max, item.id), 0) + 1;

    const newUser: User = {
      id: nextId,
      name: input.name.trim(),
      email: normalizedEmail,
      role: input.role ?? 'CASHIER',
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    set((state) => ({ staff: [...state.staff, newUser] }));
    return { ok: true, data: newUser };
  },
}));
