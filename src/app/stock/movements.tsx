import { ScreenPlaceholder } from '@/components/ui';

export default function StockMovementsScreen() {
  return (
    <ScreenPlaceholder
      title="Stock Movements"
      routePath="/stock/movements"
      phase="Phase 5"
      access="ADMIN"
      description="Audit trail of IN, OUT, and ADJUSTMENT stock movements with filters by product and movement type."
    />
  );
}
