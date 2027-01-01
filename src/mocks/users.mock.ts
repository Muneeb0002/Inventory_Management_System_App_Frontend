import type { User } from '@/types';

export const MOCK_USERS: User[] = [
  {
    id: 1,
    name: 'IMS Owner',
    email: 'admin@example.com',
    role: 'ADMIN',
    isActive: true,
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 2,
    name: 'Cashier One',
    email: 'cashier@example.com',
    role: 'CASHIER',
    isActive: true,
    createdAt: '2026-12-10T10:30:00.000Z',
  },
  {
    id: 3,
    name: 'Bilal Ahmed',
    email: 'bilal@example.com',
    role: 'CASHIER',
    isActive: true,
    createdAt: '2026-12-18T11:15:00.000Z',
  },
];

export const DEFAULT_ADMIN_USER: User = MOCK_USERS[0];
export const DEFAULT_CASHIER_USER: User = MOCK_USERS[1];
