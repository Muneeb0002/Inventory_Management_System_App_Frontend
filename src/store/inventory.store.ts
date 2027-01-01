import { create } from 'zustand';

import {
  MOCK_CATEGORIES,
  MOCK_PRODUCTS,
  MOCK_STOCK_MOVEMENTS,
} from '@/mocks';
import type {
  Category,
  CreateCategoryRequest,
  CreateProductRequest,
  LowStockProduct,
  Product,
  StockAdjustRequest,
  StockInRequest,
  StockMovement,
  UpdateProductRequest,
  User,
} from '@/types';
import { toDecimalString } from '@/utils/format';

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

interface SaleDeductionItem {
  productId: number;
  quantity: number;
}

interface InventoryState {
  categories: Category[];
  products: Product[];
  movements: StockMovement[];

  addCategory: (input: CreateCategoryRequest) => ActionResult<Category>;
  addProduct: (input: CreateProductRequest) => ActionResult<Product>;
  updateProduct: (
    id: number,
    input: UpdateProductRequest,
  ) => ActionResult<Product>;
  deleteProduct: (id: number) => ActionResult<{ id: number }>;
  stockIn: (
    input: StockInRequest,
    actor: User,
  ) => ActionResult<{ product: Product; movement: StockMovement }>;
  stockAdjust: (
    input: StockAdjustRequest,
    actor: User,
  ) => ActionResult<{ product: Product; movement: StockMovement }>;
  applySaleDeduction: (
    items: SaleDeductionItem[],
    invoiceNumber: string,
    actor: User,
  ) => ActionResult<StockMovement[]>;
  getProductByBarcode: (barcode: string) => Product | undefined;
  getLowStockProducts: () => LowStockProduct[];
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  categories: MOCK_CATEGORIES,
  products: MOCK_PRODUCTS,
  movements: MOCK_STOCK_MOVEMENTS,

  addCategory: (input) => {
    const trimmed = input.name.trim();
    if (!trimmed) {
      return { ok: false, error: 'Category name is required' };
    }
    const exists = get().categories.some(
      (cat) => cat.name.toLowerCase() === trimmed.toLowerCase(),
    );
    if (exists) {
      return { ok: false, error: 'Category already exists' };
    }

    const nextId =
      get().categories.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const category: Category = {
      id: nextId,
      name: trimmed,
      createdAt: new Date().toISOString(),
      _count: { products: 0 },
    };

    set((state) => ({ categories: [...state.categories, category] }));
    return { ok: true, data: category };
  },

  addProduct: (input) => {
    const barcode = input.barcode.trim();
    const sku = input.sku?.trim() || null;
    const state = get();

    const category = state.categories.find((c) => c.id === input.categoryId);
    if (!category) {
      return { ok: false, error: 'Selected category does not exist' };
    }
    if (state.products.some((p) => p.barcode === barcode)) {
      return { ok: false, error: 'Barcode is already in use' };
    }
    if (sku && state.products.some((p) => p.sku === sku)) {
      return { ok: false, error: 'SKU is already in use' };
    }

    const now = new Date().toISOString();
    const nextId =
      state.products.reduce((max, item) => Math.max(max, item.id), 0) + 1;

    const product: Product = {
      id: nextId,
      name: input.name.trim(),
      barcode,
      sku,
      purchaseCost: toDecimalString(input.purchaseCost),
      sellingPrice: toDecimalString(input.sellingPrice),
      currentStock: 0, // Matches backend contract: new products always start at 0
      minThreshold: input.minThreshold ?? 5,
      imageUrl: input.imageUri ?? null,
      categoryId: category.id,
      category: {
        id: category.id,
        name: category.name,
        createdAt: category.createdAt,
      },
      createdAt: now,
      updatedAt: now,
    };

    set((current) => ({
      products: [product, ...current.products],
      categories: current.categories.map((c) =>
        c.id === category.id
          ? { ...c, _count: { products: (c._count?.products ?? 0) + 1 } }
          : c,
      ),
    }));

    return { ok: true, data: product };
  },

  updateProduct: (id, input) => {
    const state = get();
    const existing = state.products.find((p) => p.id === id);
    if (!existing) {
      return { ok: false, error: 'Product not found' };
    }

    const nextBarcode = input.barcode?.trim() ?? existing.barcode;
    if (
      state.products.some((p) => p.id !== id && p.barcode === nextBarcode)
    ) {
      return { ok: false, error: 'Barcode is already in use' };
    }

    const nextSku =
      input.sku !== undefined ? input.sku.trim() || null : existing.sku;
    if (
      nextSku &&
      state.products.some((p) => p.id !== id && p.sku === nextSku)
    ) {
      return { ok: false, error: 'SKU is already in use' };
    }

    const nextCategoryId = input.categoryId ?? existing.categoryId;
    const nextCategory = state.categories.find((c) => c.id === nextCategoryId);
    if (!nextCategory) {
      return { ok: false, error: 'Selected category does not exist' };
    }

    const updated: Product = {
      ...existing,
      name: input.name?.trim() ?? existing.name,
      barcode: nextBarcode,
      sku: nextSku,
      purchaseCost:
        input.purchaseCost !== undefined
          ? toDecimalString(input.purchaseCost)
          : existing.purchaseCost,
      sellingPrice:
        input.sellingPrice !== undefined
          ? toDecimalString(input.sellingPrice)
          : existing.sellingPrice,
      minThreshold: input.minThreshold ?? existing.minThreshold,
      imageUrl: input.imageUri !== undefined ? input.imageUri : existing.imageUrl,
      categoryId: nextCategory.id,
      category: {
        id: nextCategory.id,
        name: nextCategory.name,
        createdAt: nextCategory.createdAt,
      },
      currentStock: existing.currentStock, // Never editable here
      updatedAt: new Date().toISOString(),
    };

    set((current) => ({
      products: current.products.map((p) => (p.id === id ? updated : p)),
    }));

    return { ok: true, data: updated };
  },

  deleteProduct: (id) => {
    const state = get();
    const existing = state.products.find((p) => p.id === id);
    if (!existing) {
      return { ok: false, error: 'Product not found' };
    }

    const referencedByMovement = state.movements.some((m) => m.productId === id);
    if (referencedByMovement) {
      return {
        ok: false,
        error:
          'Product cannot be deleted because it is referenced by stock movements or invoices',
      };
    }

    set((current) => ({
      products: current.products.filter((p) => p.id !== id),
      categories: current.categories.map((c) =>
        c.id === existing.categoryId
          ? {
              ...c,
              _count: {
                products: Math.max(0, (c._count?.products ?? 1) - 1),
              },
            }
          : c,
      ),
    }));

    return { ok: true, data: { id } };
  },

  stockIn: (input, actor) => {
    if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
      return { ok: false, error: 'Quantity must be a positive integer' };
    }
    const state = get();
    const product = state.products.find((p) => p.id === input.productId);
    if (!product) {
      return { ok: false, error: 'Product not found' };
    }

    const now = new Date().toISOString();
    const updatedProduct: Product = {
      ...product,
      currentStock: product.currentStock + input.quantity,
      updatedAt: now,
    };

    const nextMovementId =
      state.movements.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const movement: StockMovement = {
      id: nextMovementId,
      type: 'IN',
      quantity: input.quantity,
      note: input.note?.trim() || null,
      billImageUrl: input.billImageUri ?? null,
      productId: product.id,
      userId: actor.id,
      createdAt: now,
      user: {
        id: actor.id,
        name: actor.name,
        email: actor.email,
        role: actor.role,
      },
      product: {
        id: product.id,
        name: product.name,
        barcode: product.barcode,
      },
    };

    set((current) => ({
      products: current.products.map((p) =>
        p.id === product.id ? updatedProduct : p,
      ),
      movements: [movement, ...current.movements],
    }));

    return { ok: true, data: { product: updatedProduct, movement } };
  },

  stockAdjust: (input, actor) => {
    if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
      return { ok: false, error: 'Quantity must be a positive integer' };
    }
    const note = input.note.trim();
    if (!note) {
      return { ok: false, error: 'Reason note is required for stock adjustment' };
    }

    const state = get();
    const product = state.products.find((p) => p.id === input.productId);
    if (!product) {
      return { ok: false, error: 'Product not found' };
    }
    if (product.currentStock - input.quantity < 0) {
      return { ok: false, error: 'Adjustment would make stock negative' };
    }

    const now = new Date().toISOString();
    const updatedProduct: Product = {
      ...product,
      currentStock: product.currentStock - input.quantity,
      updatedAt: now,
    };

    const nextMovementId =
      state.movements.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const movement: StockMovement = {
      id: nextMovementId,
      type: 'ADJUSTMENT',
      quantity: input.quantity,
      note,
      billImageUrl: null,
      productId: product.id,
      userId: actor.id,
      createdAt: now,
      user: {
        id: actor.id,
        name: actor.name,
        email: actor.email,
        role: actor.role,
      },
      product: {
        id: product.id,
        name: product.name,
        barcode: product.barcode,
      },
    };

    set((current) => ({
      products: current.products.map((p) =>
        p.id === product.id ? updatedProduct : p,
      ),
      movements: [movement, ...current.movements],
    }));

    return { ok: true, data: { product: updatedProduct, movement } };
  },

  applySaleDeduction: (items, invoiceNumber, actor) => {
    const state = get();
    for (const item of items) {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product) {
        return { ok: false, error: `Product #${item.productId} not found` };
      }
      if (product.currentStock < item.quantity) {
        return {
          ok: false,
          error: `Insufficient stock for ${product.name}`,
        };
      }
    }

    const now = new Date().toISOString();
    let nextMovementId =
      state.movements.reduce((max, item) => Math.max(max, item.id), 0) + 1;

    const createdMovements: StockMovement[] = [];
    const deductionsByProduct = new Map<number, number>();

    for (const item of items) {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product) continue;

      deductionsByProduct.set(
        item.productId,
        (deductionsByProduct.get(item.productId) ?? 0) + item.quantity,
      );

      createdMovements.push({
        id: nextMovementId++,
        type: 'OUT',
        quantity: item.quantity,
        note: `Sold via ${invoiceNumber}`,
        billImageUrl: null,
        productId: product.id,
        userId: actor.id,
        createdAt: now,
        user: {
          id: actor.id,
          name: actor.name,
          email: actor.email,
          role: actor.role,
        },
        product: {
          id: product.id,
          name: product.name,
          barcode: product.barcode,
        },
      });
    }

    set((current) => ({
      products: current.products.map((product) => {
        const deduct = deductionsByProduct.get(product.id);
        if (!deduct) return product;
        return {
          ...product,
          currentStock: product.currentStock - deduct,
          updatedAt: now,
        };
      }),
      movements: [...createdMovements, ...current.movements],
    }));

    return { ok: true, data: createdMovements };
  },

  getProductByBarcode: (barcode) => {
    const normalized = barcode.trim();
    return get().products.find((p) => p.barcode === normalized);
  },

  getLowStockProducts: () => {
    return get()
      .products.filter((p) => p.currentStock <= p.minThreshold)
      .map((p) => ({
        id: p.id,
        name: p.name,
        barcode: p.barcode,
        sku: p.sku,
        currentStock: p.currentStock,
        minThreshold: p.minThreshold,
        sellingPrice: p.sellingPrice,
        categoryId: p.categoryId,
        category: {
          id: p.category?.id ?? p.categoryId,
          name: p.category?.name ?? 'Uncategorized',
        },
      }));
  },
}));
