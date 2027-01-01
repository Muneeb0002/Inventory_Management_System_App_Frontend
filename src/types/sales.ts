import type { User } from './auth';
import type { Product } from './inventory';

export interface Customer {
  id: number;
  name: string;
  phone: string | null;
  creditBalance: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerRequest {
  name: string;
  phone?: string;
}

export interface PayCreditRequest {
  amount: number;
}

export type PaymentMode = 'CASH' | 'ONLINE' | 'CREDIT';

export interface InvoiceItem {
  id: number;
  quantity: number;
  unitPrice: string;
  costPriceAtSale: string;
  invoiceId: number;
  productId: number;
  product?: Pick<Product, 'id' | 'name' | 'barcode'>;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  totalAmount: string;
  paymentMode: PaymentMode;
  cashierId: number;
  customerId: number | null;
  createdAt: string;
  cashier?: Pick<User, 'id' | 'name' | 'email' | 'role'>;
  customer?: Customer | null;
  items: InvoiceItem[];
}

export interface CreateInvoiceItemInput {
  productId: number;
  quantity: number;
}

export interface CreateInvoiceRequest {
  paymentMode: PaymentMode;
  customerId?: number;
  items: CreateInvoiceItemInput[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}
