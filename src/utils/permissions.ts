import type { User } from '@/types';

export function isAdmin(user: User | null): boolean {
  return user?.role === 'ADMIN';
}

export function isCashier(user: User | null): boolean {
  return user?.role === 'CASHIER';
}

/** Creating, editing, and deleting products is Admin-only. */
export function canManageCatalog(user: User | null): boolean {
  return isAdmin(user);
}

/** Stock in, stock adjustment, and stock movements history are Admin-only. */
export function canManageStock(user: User | null): boolean {
  return isAdmin(user);
}

/** Receiving customer credit repayments is Admin-only. */
export function canPayCredit(user: User | null): boolean {
  return isAdmin(user);
}

/** Viewing and creating staff users is Admin-only. */
export function canManageStaff(user: User | null): boolean {
  return isAdmin(user);
}
