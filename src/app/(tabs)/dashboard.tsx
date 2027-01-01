import { Redirect } from 'expo-router';

import { ScreenPlaceholder } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store';
import { isAdmin } from '@/utils';

export default function DashboardScreen() {
  const user = useAuthStore((state) => state.user);

  if (!isAdmin(user)) {
    return <Redirect href={ROUTES.POS} />;
  }

  return (
    <ScreenPlaceholder
      title="Dashboard"
      routePath="/(tabs)/dashboard"
      phase="Phase 3"
      access="ADMIN"
      description="Daily revenue, estimated net profit, invoice count, pending customer credit, top selling items, and low-stock alerts."
      actions={[
        { label: 'Open Stock In', href: ROUTES.STOCK_IN },
        { label: 'Open Stock Movements', href: ROUTES.STOCK_MOVEMENTS },
        { label: 'Open Invoices', href: ROUTES.INVOICES },
      ]}
    />
  );
}
