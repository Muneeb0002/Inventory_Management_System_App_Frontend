import { create } from 'zustand';

import { MOCK_CUSTOMERS, MOCK_INVOICES } from '@/mocks';
import type {
  CreateCustomerRequest,
  CreateInvoiceRequest,
  Customer,
  DailySummary,
  Invoice,
  InvoiceItem,
  TopSellingItem,
  User,
} from '@/types';
import {
  hasAtMostTwoDecimals,
  parseDecimal,
  toDecimalString,
} from '@/utils/format';

import { useInventoryStore } from './inventory.store';

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

interface SalesState {
  customers: Customer[];
  invoices: Invoice[];

  addCustomer: (input: CreateCustomerRequest) => ActionResult<Customer>;
  payCredit: (customerId: number, amount: number) => ActionResult<Customer>;
  createInvoice: (
    input: CreateInvoiceRequest,
    cashier: User,
  ) => ActionResult<Invoice>;
  getDailySummary: () => DailySummary;
}

function generateInvoiceNumber(seq: number): string {
  const year = new Date().getFullYear();
  const suffix = seq.toString(16).toUpperCase().padStart(8, '0');
  return `INV-${year}-${suffix}`;
}

export const useSalesStore = create<SalesState>((set, get) => ({
  customers: MOCK_CUSTOMERS,
  invoices: MOCK_INVOICES,

  addCustomer: (input) => {
    const name = input.name.trim();
    if (!name) {
      return { ok: false, error: 'Customer name is required' };
    }
    const phone = input.phone?.trim() || null;
    if (phone && get().customers.some((c) => c.phone === phone)) {
      return { ok: false, error: 'Phone number is already registered' };
    }

    const now = new Date().toISOString();
    const nextId =
      get().customers.reduce((max, item) => Math.max(max, item.id), 0) + 1;

    const customer: Customer = {
      id: nextId,
      name,
      phone,
      creditBalance: '0.00',
      createdAt: now,
      updatedAt: now,
    };

    set((state) => ({ customers: [customer, ...state.customers] }));
    return { ok: true, data: customer };
  },

  payCredit: (customerId, amount) => {
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, error: 'Payment amount must be greater than 0' };
    }
    if (!hasAtMostTwoDecimals(amount)) {
      return {
        ok: false,
        error: 'Payment amount cannot have more than 2 decimal places',
      };
    }

    const customer = get().customers.find((c) => c.id === customerId);
    if (!customer) {
      return { ok: false, error: 'Customer not found' };
    }

    const currentBalance = parseDecimal(customer.creditBalance);
    if (amount > currentBalance) {
      return { ok: false, error: 'Payment amount exceeds pending credit balance' };
    }

    const updated: Customer = {
      ...customer,
      creditBalance: toDecimalString(currentBalance - amount),
      updatedAt: new Date().toISOString(),
    };

    set((state) => ({
      customers: state.customers.map((c) => (c.id === customerId ? updated : c)),
    }));

    return { ok: true, data: updated };
  },

  createInvoice: (input, cashier) => {
    if (input.items.length === 0) {
      return { ok: false, error: 'Invoice must contain at least one item' };
    }
    if (input.paymentMode === 'CREDIT' && !input.customerId) {
      return {
        ok: false,
        error: 'Customer is required for CREDIT invoices',
      };
    }

    const customer = input.customerId
      ? get().customers.find((c) => c.id === input.customerId) ?? null
      : null;

    if (input.customerId && !customer) {
      return { ok: false, error: 'Customer not found' };
    }

    const inventoryState = useInventoryStore.getState();
    const resolvedItems: InvoiceItem[] = [];
    const nextInvoiceId =
      get().invoices.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    let nextInvoiceItemId =
      get()
        .invoices.flatMap((inv) => inv.items)
        .reduce((max, item) => Math.max(max, item.id), 0) + 1;

    let total = 0;

    for (const reqItem of input.items) {
      const product = inventoryState.products.find(
        (p) => p.id === reqItem.productId,
      );
      if (!product) {
        return { ok: false, error: `Product #${reqItem.productId} not found` };
      }
      if (!Number.isInteger(reqItem.quantity) || reqItem.quantity <= 0) {
        return { ok: false, error: `Invalid quantity for ${product.name}` };
      }
      if (product.currentStock < reqItem.quantity) {
        return { ok: false, error: `Insufficient stock for ${product.name}` };
      }

      total += parseDecimal(product.sellingPrice) * reqItem.quantity;

      resolvedItems.push({
        id: nextInvoiceItemId++,
        quantity: reqItem.quantity,
        unitPrice: product.sellingPrice,
        costPriceAtSale: product.purchaseCost,
        invoiceId: nextInvoiceId,
        productId: product.id,
        product: {
          id: product.id,
          name: product.name,
          barcode: product.barcode,
        },
      });
    }

    const invoiceNumber = generateInvoiceNumber(nextInvoiceId);
    const deduction = inventoryState.applySaleDeduction(
      input.items,
      invoiceNumber,
      cashier,
    );
    if (!deduction.ok) {
      return { ok: false, error: deduction.error };
    }

    const now = new Date().toISOString();
    const updatedCustomer =
      customer && input.paymentMode === 'CREDIT'
        ? {
            ...customer,
            creditBalance: toDecimalString(
              parseDecimal(customer.creditBalance) + total,
            ),
            updatedAt: now,
          }
        : customer;

    const invoice: Invoice = {
      id: nextInvoiceId,
      invoiceNumber,
      totalAmount: toDecimalString(total),
      paymentMode: input.paymentMode,
      cashierId: cashier.id,
      customerId: updatedCustomer?.id ?? null,
      createdAt: now,
      cashier: {
        id: cashier.id,
        name: cashier.name,
        email: cashier.email,
        role: cashier.role,
      },
      customer: updatedCustomer,
      items: resolvedItems,
    };

    set((state) => ({
      invoices: [invoice, ...state.invoices],
      customers:
        updatedCustomer && input.paymentMode === 'CREDIT'
          ? state.customers.map((c) =>
              c.id === updatedCustomer.id ? updatedCustomer : c,
            )
          : state.customers,
    }));

    return { ok: true, data: invoice };
  },

  getDailySummary: () => {
    const today = new Date().toISOString().slice(0, 10);
    const todaysInvoices = get().invoices.filter(
      (inv) => inv.createdAt.slice(0, 10) === today,
    );

    let revenue = 0;
    let profit = 0;
    const itemStats = new Map<number, TopSellingItem>();

    for (const inv of todaysInvoices) {
      revenue += parseDecimal(inv.totalAmount);
      for (const item of inv.items) {
        const unit = parseDecimal(item.unitPrice);
        const cost = parseDecimal(item.costPriceAtSale);
        const itemRevenue = unit * item.quantity;
        profit += (unit - cost) * item.quantity;

        const existing = itemStats.get(item.productId);
        if (existing) {
          existing.quantitySold += item.quantity;
          existing.revenue = toDecimalString(
            parseDecimal(existing.revenue) + itemRevenue,
          );
        } else {
          itemStats.set(item.productId, {
            productId: item.productId,
            name: item.product?.name ?? `Product #${item.productId}`,
            barcode: item.product?.barcode ?? '-',
            quantitySold: item.quantity,
            revenue: toDecimalString(itemRevenue),
          });
        }
      }
    }

    const totalPendingCredit = get().customers.reduce(
      (sum, customer) => sum + parseDecimal(customer.creditBalance),
      0,
    );

    const topSellingItems = Array.from(itemStats.values()).sort(
      (a, b) => b.quantitySold - a.quantitySold,
    );

    return {
      date: today,
      timeZone: 'Asia/Karachi',
      invoiceCount: todaysInvoices.length,
      totalDailyRevenue: toDecimalString(revenue),
      estimatedNetProfit: toDecimalString(profit),
      totalPendingCustomerCredit: toDecimalString(totalPendingCredit),
      topSellingItems,
    };
  },
}));
