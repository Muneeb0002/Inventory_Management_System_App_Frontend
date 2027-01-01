import type { User } from './auth';

export interface Category {
  id: number;
  name: string;
  createdAt: string;
  _count?: {
    products: number;
  };
}

export interface ProductCategorySummary {
  id: number;
  name: string;
  createdAt?: string;
}

export interface Product {
  id: number;
  name: string;
  barcode: string;
  sku: string | null;
  purchaseCost: string;
  sellingPrice: string;
  currentStock: number;
  minThreshold: number;
  imageUrl: string | null;
  categoryId: number;
  category?: ProductCategorySummary;
  createdAt: string;
  updatedAt: string;
}

export type StockMovementType = 'IN' | 'OUT' | 'ADJUSTMENT';

export interface StockMovement {
  id: number;
  type: StockMovementType;
  quantity: number;
  note: string | null;
  billImageUrl: string | null;
  productId: number;
  userId: number;
  createdAt: string;
  user?: Pick<User, 'id' | 'name' | 'email' | 'role'>;
  product?: Pick<Product, 'id' | 'name' | 'barcode'>;
}

export interface CreateCategoryRequest {
  name: string;
}

export interface CreateProductRequest {
  name: string;
  barcode: string;
  sku?: string;
  purchaseCost: number | string;
  sellingPrice: number | string;
  minThreshold?: number;
  categoryId: number;
  imageUri?: string;
}

/** `currentStock` is intentionally omitted — stock changes only through stock endpoints. */
export type UpdateProductRequest = Partial<
  Omit<CreateProductRequest, 'imageUri'>
> & {
  imageUri?: string | null;
};

export interface StockInRequest {
  productId: number;
  quantity: number;
  note?: string;
  billImageUri?: string;
}

export interface StockAdjustRequest {
  productId: number;
  quantity: number;
  note: string;
}

export interface ProductQueryParams {
  search?: string;
  categoryId?: number;
}

export interface StockMovementQueryParams {
  productId?: number;
  type?: StockMovementType;
}
