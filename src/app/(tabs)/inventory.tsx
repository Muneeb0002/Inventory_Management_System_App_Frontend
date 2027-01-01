import { ScreenPlaceholder } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store';
import { canManageCatalog, canManageStock } from '@/utils';

export default function InventoryScreen() {
  const user = useAuthStore((state) => state.user);
  const manageCatalog = canManageCatalog(user);
  const manageStock = canManageStock(user);

  return (
    <ScreenPlaceholder
      title="Inventory"
      routePath="/(tabs)/inventory"
      phase="Phase 4"
      access="ADMIN & CASHIER"
      description="Product search, category filter chips, barcode scan lookup. Creating/editing products and managing stock are Admin-only."
      actions={[
        ...(manageCatalog
          ? [{ label: 'Add Product (Admin)', href: ROUTES.PRODUCT_NEW }]
          : []),
        {
          label: 'Sample Product Detail (#10)',
          href: ROUTES.productDetail(10),
        },
        ...(manageStock
          ? [
              { label: 'Stock In (Admin)', href: ROUTES.STOCK_IN },
              { label: 'Adjust Stock (Admin)', href: ROUTES.STOCK_ADJUST },
              {
                label: 'Stock Movements (Admin)',
                href: ROUTES.STOCK_MOVEMENTS,
              },
            ]
          : []),
        { label: 'Open Barcode Scanner', href: ROUTES.SCANNER },
      ]}
    />
  );
}
