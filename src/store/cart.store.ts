import { create } from 'zustand';

import type { CartItem, PaymentMode, Product } from '@/types';
import { parseDecimal, toDecimalString } from '@/utils/format';

interface CartState {
  items: CartItem[];
  paymentMode: PaymentMode;
  customerId: number | null;

  addItem: (product: Product) => { ok: boolean; error?: string };
  updateQuantity: (
    productId: number,
    quantity: number,
  ) => { ok: boolean; error?: string };
  removeItem: (productId: number) => void;
  setPaymentMode: (mode: PaymentMode) => void;
  setCustomerId: (id: number | null) => void;
  clearCart: () => void;
  getTotalAmount: () => string;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  paymentMode: 'CASH',
  customerId: null,

  addItem: (product) => {
    if (product.currentStock <= 0) {
      return { ok: false, error: `${product.name} is out of stock` };
    }

    const existing = get().items.find((i) => i.product.id === product.id);
    if (existing) {
      if (existing.quantity + 1 > product.currentStock) {
        return {
          ok: false,
          error: `Only ${product.currentStock} left in stock`,
        };
      }
      set((state) => ({
        items: state.items.map((item) =>
          item.product.id === product.id
            ? { ...item, product, quantity: item.quantity + 1 }
            : item,
        ),
      }));
      return { ok: true };
    }

    set((state) => ({
      items: [...state.items, { product, quantity: 1 }],
    }));
    return { ok: true };
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return { ok: true };
    }

    const existing = get().items.find((i) => i.product.id === productId);
    if (!existing) {
      return { ok: false, error: 'Item not in cart' };
    }
    if (quantity > existing.product.currentStock) {
      return {
        ok: false,
        error: `Only ${existing.product.currentStock} left in stock`,
      };
    }

    set((state) => ({
      items: state.items.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item,
      ),
    }));
    return { ok: true };
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((item) => item.product.id !== productId),
    }));
  },

  setPaymentMode: (paymentMode) => set({ paymentMode }),

  setCustomerId: (customerId) => set({ customerId }),

  clearCart: () => set({ items: [], paymentMode: 'CASH', customerId: null }),

  getTotalAmount: () => {
    const total = get().items.reduce(
      (sum, item) => sum + parseDecimal(item.product.sellingPrice) * item.quantity,
      0,
    );
    return toDecimalString(total);
  },
}));
