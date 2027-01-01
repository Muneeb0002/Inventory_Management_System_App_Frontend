import { ScreenPlaceholder } from '@/components/ui';
import { ROUTES } from '@/constants/routes';

export default function NewProductScreen() {
  return (
    <ScreenPlaceholder
      title="Add Product"
      routePath="/products/new"
      phase="Phase 4"
      access="ADMIN"
      description="Create product form (multipart/form-data fields: name, barcode, sku, purchaseCost, sellingPrice, minThreshold, categoryId, optional image). Starts with currentStock = 0."
      actions={[{ label: 'Scan Barcode', href: ROUTES.SCANNER }]}
    />
  );
}
