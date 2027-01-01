export interface LowStockProduct {
  id: number;
  name: string;
  barcode: string;
  sku: string | null;
  currentStock: number;
  minThreshold: number;
  sellingPrice: string;
  categoryId: number;
  category: {
    id: number;
    name: string;
  };
}

export interface TopSellingItem {
  productId: number;
  name: string;
  barcode: string;
  quantitySold: number;
  revenue: string;
}

export interface DailySummary {
  date: string;
  timeZone: string;
  invoiceCount: number;
  totalDailyRevenue: string;
  estimatedNetProfit: string;
  totalPendingCustomerCredit: string;
  topSellingItems: TopSellingItem[];
}

export interface ApiErrorResponse {
  message: string;
  errors?: Record<string, string[] | string>;
}
