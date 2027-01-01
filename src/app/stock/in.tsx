import { ScreenPlaceholder } from '@/components/ui';

export default function StockInScreen() {
  return (
    <ScreenPlaceholder
      title="Stock In"
      routePath="/stock/in"
      phase="Phase 5"
      access="ADMIN"
      description="Add incoming stock for a product with positive quantity, optional note, and optional supplier bill photo (billImage)."
    />
  );
}
