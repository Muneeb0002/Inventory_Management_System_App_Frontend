import { z } from 'zod';

import { hasAtMostTwoDecimals } from '@/utils/format';

export const paymentModeSchema = z.enum(['CASH', 'ONLINE', 'CREDIT']);

export const createCustomerSchema = z.object({
  name: z.string().trim().min(1, 'Customer name is required'),
  phone: z.string().trim().optional(),
});

export const payCreditSchema = z.object({
  amount: z
    .number()
    .positive('Amount must be greater than 0')
    .refine(
      (val) => hasAtMostTwoDecimals(val),
      'Amount cannot have more than 2 decimal places',
    ),
});

export const invoiceItemInputSchema = z.object({
  productId: z.number().int().positive('Invalid product'),
  quantity: z.number().int().positive('Quantity must be greater than 0'),
});

export const createInvoiceSchema = z
  .object({
    paymentMode: paymentModeSchema,
    customerId: z.number().int().positive().optional(),
    items: z.array(invoiceItemInputSchema).min(1, 'Add at least one item to cart'),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMode === 'CREDIT' && !data.customerId) {
      ctx.addIssue({
        code: 'custom',
        path: ['customerId'],
        message: 'Customer is required for CREDIT invoices',
      });
    }
  });

export type CreateCustomerFormValues = z.infer<typeof createCustomerSchema>;
export type PayCreditFormValues = z.infer<typeof payCreditSchema>;
export type CreateInvoiceFormValues = z.infer<typeof createInvoiceSchema>;
