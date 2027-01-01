import { ScreenPlaceholder } from '@/components/ui';

export default function StockAdjustScreen() {
  return (
    <ScreenPlaceholder
      title="Adjust Stock"
      routePath="/stock/adjust"
      phase="Phase 5"
      access="ADMIN"
      description="Subtract damaged/expired stock with required reason note. Prevents stock from going negative."
    />
  );
}
