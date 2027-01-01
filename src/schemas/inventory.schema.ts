import { z } from 'zod';

const decimalMoneySchema = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, 'Enter a valid amount (max 2 decimal places)')
  .refine((val) => Number(val) > 0, 'Amount must be greater than 0');

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required'),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required'),
  barcode: z.string().trim().min(1, 'Barcode is required'),
  sku: z.string().trim().optional(),
  purchaseCost: decimalMoneySchema,
  sellingPrice: decimalMoneySchema,
  minThreshold: z.number().int().min(0, 'Min threshold cannot be negative'),
  categoryId: z.number().int().positive('Select a valid category'),
  imageUri: z.string().optional(),
});

/** Form schema using string values for TextInput compatibility with zodResolver. */
export const productFormSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required'),
  barcode: z.string().trim().min(1, 'Barcode is required'),
  sku: z.string().trim(),
  purchaseCost: decimalMoneySchema,
  sellingPrice: decimalMoneySchema,
  minThreshold: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Enter a whole number (0 or higher)'),
  categoryId: z.number().int().positive('Select a valid category'),
  imageUri: z.string(),
});

/** `currentStock` is never editable via update product. */
export const updateProductSchema = createProductSchema.partial();

export const stockInSchema = z.object({
  productId: z.number().int().positive('Select a product'),
  quantity: z.number().int().positive('Quantity must be greater than 0'),
  note: z.string().trim().optional(),
  billImageUri: z.string().optional(),
});

export const stockAdjustSchema = z.object({
  productId: z.number().int().positive('Select a product'),
  quantity: z.number().int().positive('Quantity must be greater than 0'),
  note: z.string().trim().min(1, 'Reason note is required for stock adjustment'),
});

/** Form schemas using string quantities for TextInput + zodResolver compatibility. */
export const stockInFormSchema = z.object({
  productId: z.number().int().positive('Select a product'),
  quantity: z
    .string()
    .trim()
    .regex(/^[1-9]\d*$/, 'Enter a positive whole number'),
  note: z.string().trim(),
  billImageUri: z.string(),
});

export const stockAdjustFormSchema = z.object({
  productId: z.number().int().positive('Select a product'),
  quantity: z
    .string()
    .trim()
    .regex(/^[1-9]\d*$/, 'Enter a positive whole number'),
  note: z.string().trim().min(1, 'Reason note is required for stock adjustment'),
});

export type CreateCategoryFormValues = z.infer<typeof createCategorySchema>;
export type CreateProductFormValues = z.infer<typeof createProductSchema>;
export type ProductFormValues = z.infer<typeof productFormSchema>;
export type UpdateProductFormValues = z.infer<typeof updateProductSchema>;
export type StockInFormValues = z.infer<typeof stockInSchema>;
export type StockAdjustFormValues = z.infer<typeof stockAdjustSchema>;
export type StockInFormInputValues = z.infer<typeof stockInFormSchema>;
export type StockAdjustFormInputValues = z.infer<typeof stockAdjustFormSchema>;
