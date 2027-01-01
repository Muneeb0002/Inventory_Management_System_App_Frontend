import { useLocalSearchParams } from 'expo-router';

import { ScreenPlaceholder } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store';
import { canManageCatalog, canManageStock } from '@/utils';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuthStore((state) => state.user);
  const productId = id ?? '10';

  return (
    <ScreenPlaceholder
      title={`Product #${productId}`}
      routePath={`/products/${productId}`}
      phase="Phase 4"
      access="ADMIN & CASHIER"
      description="Complete product details, pricing, stock status, and Admin-only quick actions (Edit, Stock In, Adjust Stock, Delete)."
      actions={[
        ...(canManageCatalog(user)
          ? [{ label: 'Edit Product (Admin)', href: ROUTES.productEdit(productId) }]
          : []),
        ...(canManageStock(user)
          ? [
              { label: 'Stock In (Admin)', href: ROUTES.STOCK_IN },
              { label: 'Adjust Stock (Admin)', href: ROUTES.STOCK_ADJUST },
            ]
          : []),
      ]}
    />
  );
}
