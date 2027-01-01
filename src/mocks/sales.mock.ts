import type { Customer, Invoice } from '@/types';

export const MOCK_CUSTOMERS: Customer[] = [
  {
    id: 5,
    name: 'Ali Khan',
    phone: '+923001234567',
    creditBalance: '1440.00',
    createdAt: '2026-12-10T11:00:00.000Z',
    updatedAt: '2026-12-27T12:00:00.000Z',
  },
  {
    id: 6,
    name: 'Usman Tariq',
    phone: '+923219876543',
    creditBalance: '2860.00',
    createdAt: '2026-12-14T14:20:00.000Z',
    updatedAt: '2026-12-26T17:10:00.000Z',
  },
  {
    id: 7,
    name: 'Sara Mahmood',
    phone: '+923335551122',
    creditBalance: '0.00',
    createdAt: '2026-12-20T09:40:00.000Z',
    updatedAt: '2026-12-24T13:00:00.000Z',
  },
];

const TODAY_ISO_PREFIX = new Date().toISOString().slice(0, 10);

export const MOCK_INVOICES: Invoice[] = [
  {
    id: 21,
    invoiceNumber: 'INV-2026-3A2B4C5D',
    totalAmount: '320.00',
    paymentMode: 'CREDIT',
    cashierId: 2,
    customerId: 5,
    createdAt: `${TODAY_ISO_PREFIX}T09:15:00.000Z`,
    cashier: {
      id: 2,
      name: 'Cashier One',
      email: 'cashier@example.com',
      role: 'CASHIER',
    },
    customer: MOCK_CUSTOMERS[0],
    items: [
      {
        id: 31,
        quantity: 2,
        unitPrice: '160.00',
        costPriceAtSale: '120.00',
        invoiceId: 21,
        productId: 10,
        product: { id: 10, name: 'Tea Pack', barcode: '8901234567890' },
      },
    ],
  },
  {
    id: 22,
    invoiceNumber: 'INV-2026-7F9E1D2C',
    totalAmount: '2280.00',
    paymentMode: 'CASH',
    cashierId: 2,
    customerId: null,
    createdAt: `${TODAY_ISO_PREFIX}T10:40:00.000Z`,
    cashier: {
      id: 2,
      name: 'Cashier One',
      email: 'cashier@example.com',
      role: 'CASHIER',
    },
    customer: null,
    items: [
      {
        id: 32,
        quantity: 1,
        unitPrice: '1720.00',
        costPriceAtSale: '1450.00',
        invoiceId: 22,
        productId: 12,
        product: { id: 12, name: 'Basmati Rice 5kg', barcode: '8901234567892' },
      },
      {
        id: 33,
        quantity: 1,
        unitPrice: '560.00',
        costPriceAtSale: '480.00',
        invoiceId: 22,
        productId: 13,
        product: { id: 13, name: 'Cooking Oil 1L', barcode: '8901234567893' },
      },
    ],
  },
  {
    id: 23,
    invoiceNumber: 'INV-2026-9B4C2A1E',
    totalAmount: '780.00',
    paymentMode: 'ONLINE',
    cashierId: 1,
    customerId: 7,
    createdAt: `${TODAY_ISO_PREFIX}T11:25:00.000Z`,
    cashier: {
      id: 1,
      name: 'IMS Owner',
      email: 'admin@example.com',
      role: 'ADMIN',
    },
    customer: MOCK_CUSTOMERS[2],
    items: [
      {
        id: 34,
        quantity: 2,
        unitPrice: '290.00',
        costPriceAtSale: '245.00',
        invoiceId: 23,
        productId: 15,
        product: {
          id: 15,
          name: 'Full Cream Milk 1L',
          barcode: '8901234567895',
        },
      },
      {
        id: 35,
        quantity: 2,
        unitPrice: '100.00',
        costPriceAtSale: '65.00',
        invoiceId: 23,
        productId: 17,
        product: {
          id: 17,
          name: 'Classic Potato Chips',
          barcode: '8901234567897',
        },
      },
    ],
  },
];
