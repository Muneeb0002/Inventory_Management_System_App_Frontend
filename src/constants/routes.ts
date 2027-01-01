import type { Href } from 'expo-router';

/**
 * Centralized route definitions typed as `Href` so screens stay compatible
 * with Expo Router `typedRoutes` before and after `.expo/types/router.d.ts` regenerates.
 */
export const ROUTES = {
  LOGIN: '/(auth)/login' as Href,

  DASHBOARD: '/(tabs)/dashboard' as Href,
  POS: '/(tabs)/pos' as Href,
  INVENTORY: '/(tabs)/inventory' as Href,
  CUSTOMERS: '/(tabs)/customers' as Href,
  MORE: '/(tabs)/more' as Href,

  PRODUCT_NEW: '/products/new' as Href,
  productDetail: (id: number | string): Href =>
    `/products/${id}` as Href,
  productEdit: (id: number | string): Href =>
    `/products/edit/${id}` as Href,

  STOCK_IN: '/stock/in' as Href,
  stockInForProduct: (productId: number | string): Href =>
    ({ pathname: '/stock/in', params: { productId: String(productId) } }) as Href,
  STOCK_ADJUST: '/stock/adjust' as Href,
  stockAdjustForProduct: (productId: number | string): Href =>
    ({
      pathname: '/stock/adjust',
      params: { productId: String(productId) },
    }) as Href,
  STOCK_MOVEMENTS: '/stock/movements' as Href,

  customerDetail: (id: number | string): Href =>
    `/customers/${id}` as Href,

  INVOICES: '/invoices' as Href,
  invoiceDetail: (id: number | string): Href =>
    `/invoices/${id}` as Href,

  STAFF: '/staff' as Href,
  STAFF_NEW: '/staff/new' as Href,

  SCANNER: '/scanner' as Href,
  scannerForTarget: (target: 'inventory' | 'product-form' | 'pos'): Href =>
    ({ pathname: '/scanner', params: { target } }) as Href,
} as const;
